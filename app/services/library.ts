import { cached, tracked } from "@glimmer/tracking";
import { registerDestructor } from "@ember/destroyable";
import Service, { service } from "@ember/service";

import { type DiskFile } from "#files/folder.ts";
import { fromLink, isSoundLink } from "#files/share.ts";
import { storage, type StoredPreset } from "#files/storage.ts";
import { STARTERS } from "#presets/starters.ts";
import { asText } from "#serum/cbor.ts";
import { compile } from "#serum/compile.ts";
import {
  headerEnd,
  PREFIX_SIZE,
  readSerumFile,
  readSerumHeader,
  type SerumFile,
} from "#serum/container.ts";
import { hasOnlyDefaultShapes, learnSettingNumbers } from "#serum/document.ts";

import type FilesService from "./files.ts";
import type { PickedFile } from "./files.ts";
import type PatchService from "./patch.ts";

export interface PresetEntry {
  id: string;
  name: string;
  author: string;
  folder: string;
  /** A second folder that it is shown in */
  alsoIn?: string;
  tags: string[];
  isStarter: boolean;
  /** It is a file in the user's folder, and not in the storage of the browser */
  isOnDisk?: boolean;
}

interface DiskPreset {
  entry: PresetEntry;
  /** Of its contents, as the file says */
  hash: string;
  open: DiskFile["open"];
}

export interface AddResult {
  presets: PresetEntry[];
  sounds: number;
  problems: { name: string; reason: string }[];
}

/** The start of the id of a preset in the user's folder */
const DISK = "disk:";
const OPEN_KEY = "web-synth:open";
const PRESET_FILE = /\.serumpreset$/i;
/** How many files are read at the same time */
const AT_ONCE = 24;
/** How long the page may wait for a check of the presets, in milliseconds */
const SLICE = 8;
/** How often the list shows what a long check found, in milliseconds */
const SHOW_EVERY = 300;
/** A longer one is not from Serum */
const LONGEST_HEADER = 1024 * 1024;

/** Else a reload would bring the sound of the link back */
function forgetLink() {
  const { hash, pathname, search } = window.location;

  if (isSoundLink(hash)) window.history.replaceState(window.history.state, "", pathname + search);
}

const texts = (value: unknown) => (Array.isArray(value) ? value.map(String) : []);

const toEntry = ({ id, name, author, folder, tags }: StoredPreset): PresetEntry => ({
  id,
  name,
  author,
  folder,
  tags,
  isStarter: false,
});

/** Reads the name and tags of a preset, and not its sound */
async function readEntry({ path, open }: DiskFile): Promise<DiskPreset> {
  const parts = path.split("/");
  const entry = {
    id: `${DISK}${path}`,
    name: (parts.at(-1) ?? path).replace(PRESET_FILE, ""),
    author: "",
    folder: parts.at(-2) ?? "",
    tags: [] as string[],
    isStarter: false,
    isOnDisk: true,
  };

  let hash = "";

  try {
    const file = await open();
    const read = async (end: number) => new Uint8Array(await file.slice(0, end).arrayBuffer());
    const end = headerEnd(await read(PREFIX_SIZE));

    if (end > LONGEST_HEADER) return { entry, hash, open };

    const header = readSerumHeader(await read(end));

    entry.name = asText(header?.presetName) || entry.name;
    entry.author = asText(header?.presetAuthor);
    entry.tags = texts(header?.tags);
    hash = asText(header?.hash);
  } catch {
    // it is in the list by its file name, and opening it says what is wrong
  }

  return { entry, hash, open };
}

const pause = () => new Promise((resolve) => setTimeout(resolve));

/** The presets in the user's folder, the ones that were added or saved here, and our own */
export default class LibraryService extends Service {
  @service declare files: FilesService;
  @service declare patch: PatchService;

  @tracked stored: readonly StoredPreset[] = [];
  /** The presets in the user's folder. They are only read when they are opened. */
  @tracked onDisk: readonly DiskPreset[] = [];
  /** Whether the list only has presets that play nothing but the default shapes */
  @tracked onlyDefaultShapes = false;
  /** The ids of the presets that are known to play only the default shapes */
  @tracked withDefaultShapes: ReadonlySet<string> = new Set();
  @tracked isCheckingShapes = false;
  /** What is wrong with the preset that did not open */
  @tracked problem = "";

  /** Goes up with each preset that is opened, so that a slow one does not come after a newer one */
  #turn = 0;
  /** Goes up with each check of the shapes, so that a new one ends the one before */
  #check = 0;
  /** What the checks found. A preset that is saved again is a new object. */
  #shapes = new WeakMap<object, boolean>();
  /** The preset of the last visit, while its folder is not open yet */
  #waitingFor: string | undefined;

  @cached
  get entries(): PresetEntry[] {
    const starters = STARTERS.map(({ id, name, folder, alsoIn, tags }) => ({
      id,
      name,
      author: "",
      folder,
      alsoIn,
      tags,
      isStarter: true,
    }));
    const hashes = new Set(this.onDisk.map(({ hash }) => hash).filter(Boolean));
    // a copy of a file in the folder is not shown twice, and one that was changed here is
    const stored = this.stored.filter(
      ({ bytes }) => hashes.size === 0 || !hashes.has(asText(readSerumHeader(bytes)?.hash)),
    );
    const mine = [...stored.map(toEntry), ...this.onDisk.map(({ entry }) => entry)].sort(
      (a, b) => a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name),
    );

    return [...mine, ...starters];
  }

  async load() {
    try {
      this.stored = await storage.presets.all();
    } catch {
      // without storage, there are the built-in presets
    }

    if (this.isDestroying) return;

    window.addEventListener("hashchange", this.#onHash);
    registerDestructor(this, () => window.removeEventListener("hashchange", this.#onHash));

    const last = localStorage.getItem(OPEN_KEY);
    const isThere = last !== null && this.entries.some(({ id }) => id === last);

    const isOpen = await this.openLink();

    if (this.isDestroying) return;

    if (!isOpen) {
      const { problem } = this;

      this.open(isThere ? last : (STARTERS[1]?.id ?? ""));
      // what is wrong with the link
      this.problem = problem;

      if (last?.startsWith(DISK)) {
        this.#waitingFor = last;
        localStorage.setItem(OPEN_KEY, last);
      }
    }

    // not awaited: a large folder takes a moment, and the synth already plays
    void this.files.openLast().then(this.#useFolder).catch(this.#onLostFolder);
  }

  /** The folder of the last visit, after the browser asked the user */
  unlockFolder = async () => {
    try {
      await this.#useFolder(await this.files.unlock());
    } catch {
      this.#onLostFolder();
    }
  };

  #onLostFolder = () => {
    if (this.isDestroying) return;

    this.files.lockedFolder = undefined;
    this.problem = "Your Serum folder is not where it was. Open it again to use it.";
  };

  /** Lets the user pick their folder. Returns how many presets are in it, or undefined. */
  pickFolder = async () => this.#useFolder(await this.files.pick());

  #useFolder = async (files: DiskFile[] | undefined) => {
    if (!files || this.isDestroying) return;

    const presets = files.filter(({ path }) => PRESET_FILE.test(path));
    const found: DiskPreset[] = [];

    // sounds that were missing can be there now
    this.patch.reload();

    for (let i = 0; i < presets.length; i += AT_ONCE) {
      const some = presets.slice(i, i + AT_ONCE);
      const read = await Promise.all(some.map(readEntry));

      if (this.isDestroying) return;
      found.push(...read);
    }

    this.onDisk = found;
    void this.#checkShapes();

    const wanted = this.#waitingFor;

    this.#waitingFor = undefined;
    // only when the user did nothing else in the meantime
    if (wanted && !this.patch.isChanged && found.some(({ entry }) => entry.id === wanted))
      this.open(wanted);

    return presets.length;
  };

  #read(id: string): SerumFile | undefined {
    const starter = STARTERS.find((other) => other.id === id);

    if (starter) return starter.sketch();

    const stored = this.stored.find((other) => other.id === id);

    return stored && readSerumFile(stored.bytes);
  }

  /** Reads a preset without opening it */
  async read(id: string) {
    const onDisk = this.onDisk.find(({ entry }) => entry.id === id);

    return onDisk
      ? readSerumFile(new Uint8Array(await (await onDisk.open()).arrayBuffer()))
      : this.#read(id);
  }

  toggleDefaultShapes = () => {
    this.onlyDefaultShapes = !this.onlyDefaultShapes;
    void this.#checkShapes();
  };

  /**
   * Which waveforms a preset plays is in its contents, which the list does not read. So this only
   * reads them while the user asks for it, in short turns, because there can be thousands.
   */
  async #checkShapes() {
    const check = ++this.#check;

    if (!this.onlyDefaultShapes) {
      this.isCheckingShapes = false;

      return;
    }

    const presets = [
      ...STARTERS.map((starter) => ({ id: starter.id, source: starter, read: starter.sketch })),
      ...this.stored.map((preset) => ({
        id: preset.id,
        source: preset,
        read: () => readSerumFile(preset.bytes),
      })),
      ...this.onDisk.map((preset) => ({
        id: preset.entry.id,
        source: preset,
        read: async () => readSerumFile(new Uint8Array(await (await preset.open()).arrayBuffer())),
      })),
    ];
    const show = () => {
      this.withDefaultShapes = new Set(
        presets.filter(({ source }) => this.#shapes.get(source)).map(({ id }) => id),
      );
    };

    this.isCheckingShapes = true;

    let paused = performance.now();
    let shown = paused;

    for (const { source, read } of presets) {
      if (this.#shapes.has(source)) continue;

      let isDefault = false;

      try {
        const file = read();

        isDefault = hasOnlyDefaultShapes((file instanceof Promise ? await file : file).state);
      } catch {
        // opening it says what is wrong
      }

      this.#shapes.set(source, isDefault);

      if (performance.now() - paused > SLICE) {
        await pause();
        paused = performance.now();
      }

      if (this.isDestroying || check !== this.#check) return;

      if (performance.now() - shown > SHOW_EVERY) {
        show();
        shown = performance.now();
      }
    }

    show();
    this.isCheckingShapes = false;
  }

  #onHash = () => void this.openLink();

  /** Opens the sound that is in the address of the page. Returns whether there was one. */
  openLink = async () => {
    const { hash } = window.location;

    if (!isSoundLink(hash)) return false;

    const turn = ++this.#turn;

    try {
      const file = await fromLink(hash);

      // this fails here, and not in the synth, when the link has something strange in it
      compile(file.state);
      if (this.isDestroying || turn !== this.#turn) return false;
      this.problem = "";
      this.#waitingFor = undefined;
      learnSettingNumbers(file.state);
      this.patch.open(file);

      return true;
    } catch (error) {
      if (this.isDestroying || turn !== this.#turn) return false;
      this.problem = error instanceof Error ? error.message : String(error);
      forgetLink();

      return false;
    }
  };

  open = (id: string) => {
    const turn = ++this.#turn;
    const onDisk = this.onDisk.find(({ entry }) => entry.id === id);

    this.problem = "";
    this.#waitingFor = undefined;

    if (onDisk) {
      void this.#openFromDisk(onDisk, turn);

      return;
    }

    const file = this.#read(id);

    if (file) this.#show(file, id);
  };

  async #openFromDisk({ entry, open }: DiskPreset, turn: number) {
    try {
      const file = readSerumFile(new Uint8Array(await (await open()).arrayBuffer()));

      if (!this.isDestroying && turn === this.#turn) this.#show(file, entry.id);
    } catch (error) {
      if (this.isDestroying || turn !== this.#turn) return;

      const reason = error instanceof Error ? error.message : String(error);

      this.problem = `${entry.name}: ${reason}`;
    }
  }

  #show(file: SerumFile, id: string) {
    learnSettingNumbers(file.state);
    this.patch.open(file, id);
    forgetLink();
    localStorage.setItem(OPEN_KEY, id);
  }

  /** The next or the previous one in the list */
  step = (by: number) => {
    const { entries } = this;
    const index = entries.findIndex(({ id }) => id === this.patch.storedId);
    const next = entries[(index + by + entries.length) % entries.length];

    if (next) this.open(next.id);
  };

  /** Takes presets and sound files, in any mix */
  async add(picked: PickedFile[]): Promise<AddResult> {
    const result: AddResult = { presets: [], sounds: 0, problems: [] };
    const added: StoredPreset[] = [];

    this.files.add(picked);

    for (const { path, file } of picked) {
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
          folder: folder || "Added",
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
    void this.#checkShapes();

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

    const { file } = patch;
    const tags = texts(file.header.tags);
    const { author } = patch;
    const bytes = await patch.toBytes();

    if (this.isDestroying) return;

    const preset: StoredPreset = {
      id: isSame ? current.id : `saved:${crypto.randomUUID()}`,
      name,
      author,
      folder: isSame ? current.folder : "Saved",
      tags,
      addedAt: Date.now(),
      bytes,
    };

    await this.#store([preset]);
    // the user can have opened another one in the meantime
    if (this.isDestroying || patch.file !== file) return;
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
