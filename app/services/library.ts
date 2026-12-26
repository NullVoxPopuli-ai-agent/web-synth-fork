import { cached, tracked } from "@glimmer/tracking";
import Service, { service } from "@ember/service";

import { storage, type StoredPreset } from "#files/storage.ts";
import { STARTERS } from "#presets/starters.ts";
import { asText } from "#serum/cbor.ts";
import { compile } from "#serum/compile.ts";
import { readSerumFile, type SerumFile } from "#serum/container.ts";
import { learnSettingNumbers } from "#serum/document.ts";

import type FilesService from "./files.ts";
import type { UploadedFile } from "./files.ts";
import type PatchService from "./patch.ts";

export interface PresetEntry {
  id: string;
  name: string;
  author: string;
  folder: string;
  tags: string[];
  isStarter: boolean;
}

export interface UploadResult {
  presets: PresetEntry[];
  sounds: number;
  problems: { name: string; reason: string }[];
}

const OPEN_KEY = "web-synth:open";
const STARTER_FOLDER = "Built in";

const texts = (value: unknown) => (Array.isArray(value) ? value.map(String) : []);

const toEntry = ({ id, name, author, folder, tags }: StoredPreset): PresetEntry => ({
  id,
  name,
  author,
  folder,
  tags,
  isStarter: false,
});

/** The uploaded and saved presets */
export default class LibraryService extends Service {
  @service declare files: FilesService;
  @service declare patch: PatchService;

  @tracked stored: readonly StoredPreset[] = [];

  @cached
  get entries(): PresetEntry[] {
    const starters = STARTERS.map(({ id, name, tags }) => ({
      id,
      name,
      author: "",
      folder: STARTER_FOLDER,
      tags,
      isStarter: true,
    }));
    const mine = this.stored
      .map(toEntry)
      .sort((a, b) => a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name));

    return [...mine, ...starters];
  }

  async load() {
    try {
      this.stored = await storage.presets.all();
    } catch {
      // without storage, there are the built-in presets
    }

    if (this.isDestroying) return;

    const last = localStorage.getItem(OPEN_KEY);
    const isThere = last !== null && this.entries.some(({ id }) => id === last);

    this.open(isThere ? last : (STARTERS[1]?.id ?? ""));
  }

  #read(id: string): SerumFile | undefined {
    const starter = STARTERS.find((other) => other.id === id);

    if (starter) return starter.make();

    const stored = this.stored.find((other) => other.id === id);

    return stored && readSerumFile(stored.bytes);
  }

  open = (id: string) => {
    const file = this.#read(id);

    if (!file) return;
    learnSettingNumbers(file.state);
    this.patch.open(file, id);
    localStorage.setItem(OPEN_KEY, id);
  };

  /** The next or the previous one in the list */
  step = (by: number) => {
    const { entries } = this;
    const index = entries.findIndex(({ id }) => id === this.patch.storedId);
    const next = entries[(index + by + entries.length) % entries.length];

    if (next) this.open(next.id);
  };

  /** Takes presets and sound files, in any mix */
  async upload(uploads: UploadedFile[]): Promise<UploadResult> {
    const result: UploadResult = { presets: [], sounds: 0, problems: [] };
    const added: StoredPreset[] = [];

    this.files.add(uploads);

    for (const { path, file } of uploads) {
      if (!/\.(serumpreset|fxp)$/i.test(path)) {
        result.sounds++;
        continue;
      }

      const name = file.name.replace(/\.\w+$/, "");

      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const { header, state } = readSerumFile(bytes);
        const folder = path.split("/").slice(0, -1).at(-1) ?? "";

        // this also shows whether the app can work with it
        const { files } = compile(state);

        await Promise.all(files.map((reference) => this.files.keep(reference)));

        added.push({
          // the same file again replaces the first one
          id: `${path}:${String(header.hash)}`,
          name: asText(header.presetName) || name,
          author: asText(header.presetAuthor),
          folder: folder || "Uploads",
          tags: texts(header.tags),
          addedAt: Date.now(),
          bytes,
        });
      } catch (error) {
        result.problems.push({
          name: file.name,
          reason: error instanceof Error ? error.message : String(error),
        });
      }
    }

    await this.#store(added);
    // presets from before can now find their sounds
    if (result.sounds > 0) await this.#keepSounds();
    if (this.isDestroying) return result;
    if (result.sounds > 0) this.patch.reload();
    result.presets = added.map(toEntry);

    return result;
  }

  async #store(presets: StoredPreset[]) {
    const ids = new Set(presets.map(({ id }) => id));

    this.stored = [...this.stored.filter(({ id }) => !ids.has(id)), ...presets];

    try {
      for (const preset of presets) await storage.presets.put(preset);
    } catch {
      // the storage is full or not allowed, and the presets are there until the page closes
    }
  }

  async #keepSounds() {
    for (const { bytes } of this.stored) {
      for (const reference of compile(readSerumFile(bytes).state).files) {
        await this.files.keep(reference);
      }
    }
  }

  /** Saves the open preset, under a name of its own or over the one that it came from */
  save = async (name: string) => {
    const { patch } = this;
    const current = this.stored.find(({ id }) => id === patch.storedId);
    const isSame = current?.name === name;

    patch.rename(name);

    const preset: StoredPreset = {
      id: isSame ? current.id : `saved:${crypto.randomUUID()}`,
      name,
      author: patch.author,
      folder: isSame ? current.folder : "Saved",
      tags: texts(patch.file.header.tags),
      addedAt: Date.now(),
      bytes: patch.toBytes(),
    };

    await this.#store([preset]);
    if (this.isDestroying) return;
    patch.storedId = preset.id;
    patch.isChanged = false;
    localStorage.setItem(OPEN_KEY, preset.id);
  };

  remove = async (id: string) => {
    this.stored = this.stored.filter((preset) => preset.id !== id);

    try {
      await storage.presets.remove(id);
    } catch {
      // it is gone from the list, and that is all that can be done
    }
  };
}
