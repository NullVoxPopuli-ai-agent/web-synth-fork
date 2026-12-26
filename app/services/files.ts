import { tracked } from "@glimmer/tracking";
import Service from "@ember/service";

import { storage } from "#files/storage.ts";

import type { FileKind, FileReference } from "#serum/document.ts";

export interface UploadedFile {
  /** With its folders, when a folder was uploaded */
  path: string;
  file: File;
}

const normal = (path: string) => path.replaceAll("\\", "/").replace(/^\/+/, "").toLowerCase();
const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const folderOf = (path: string) => path.slice(0, path.lastIndexOf("/") + 1);

const SOUND_FILE = /\.(wav|aiff?|flac|mp3|ogg|sfz)$/i;

/** Removes "folder/.." from a path */
function resolvePath(path: string) {
  const parts: string[] = [];

  for (const part of path.split("/")) {
    if (part === "..") parts.pop();
    else if (part !== "." && part !== "") parts.push(part);
  }

  return parts.join("/");
}

/**
 * The user's own wavetables, noises and samples.
 *
 * Presets only have the names of their files. The user picks their Serum folder, and every file that a
 * preset needs is then kept in the browser. The rest of the folder is only there until the page closes,
 * because Serum's library is several gigabytes.
 */
export default class FilesService extends Service {
  @tracked folderSize = 0;
  /** Goes up when there are new files */
  @tracked revision = 0;
  @tracked storedPaths: readonly string[] = [];

  #folder = new Map<string, { path: string; file: File }>();
  #byName = new Map<string, string[]>();

  async load() {
    try {
      this.storedPaths = (await storage.files.paths()).map(String);
    } catch {
      // without storage, files last until the page closes
    }
  }

  add(files: UploadedFile[]) {
    for (const { path, file } of files) {
      if (!SOUND_FILE.test(path)) continue;

      const key = normal(path);
      const name = nameOf(key);

      if (!this.#folder.has(key)) this.#byName.set(name, [...(this.#byName.get(name) ?? []), key]);
      this.#folder.set(key, { path, file });
    }

    this.folderSize = this.#folder.size;
    this.revision++;
  }

  #search(path: string) {
    const wanted = normal(path);
    const candidates = this.#byName.get(nameOf(wanted)) ?? [];
    const exact = candidates.find((key) => key === wanted || key.endsWith(`/${wanted}`));
    // the folders can differ, but with one file of that name there is no doubt
    const key = exact ?? (candidates.length === 1 ? candidates[0] : undefined);

    return key === undefined ? undefined : this.#folder.get(key)?.file;
  }

  /** Looks in what the browser kept, and then in the picked folder */
  async find(path: string): Promise<Blob | undefined> {
    const key = normal(path);
    const inFolder = this.#search(path);

    if (inFolder) {
      await this.#keep(key, inFolder);

      return inFolder;
    }

    try {
      return (await storage.files.get(key))?.file;
    } catch {
      return undefined;
    }
  }

  async #keep(path: string, file: File) {
    if (this.storedPaths.includes(path)) return;

    try {
      // a copy, because the file on the disk can move
      await storage.files.put({ path, file: new Blob([await file.arrayBuffer()]) });
      if (!this.isDestroying) this.storedPaths = [...this.storedPaths, path];
    } catch {
      // the storage is full or not allowed, and the file still works until the page closes
    }
  }

  /** For a recording of an instrument, whose path starts at the instrument */
  findNext(instrument: string, path: string) {
    return this.find(resolvePath(`${folderOf(instrument)}${path}`));
  }

  /** Keeps the files of a preset, and all recordings of its instruments */
  async keep({ path }: FileReference) {
    await this.find(path);
  }

  /** The files that suit a kind of oscillator, like presets write them */
  list(kind: FileKind) {
    void this.revision;

    const all = [...[...this.#folder.values()].map(({ path }) => path), ...this.storedPaths];
    const seen = new Set<string>();

    return all
      .map((path) => {
        const [, inside] =
          /(?:^|\/)(?:tables|noises|samples|multisamples|impulses|irs)\/(.+)$/i.exec(path) ?? [];

        return { path, short: inside ?? path };
      })
      .filter(({ path, short }) => {
        const key = normal(short);

        if (seen.has(key)) return false;
        if (kind === "wavetable" && !/\.wav$/i.test(path)) return false;
        if (kind === "wavetable" && /(^|\/)(noises|samples|multisamples|impulses)\//i.test(path))
          return false;
        if (kind === "noise" && /(^|\/)(tables|multisamples)\//i.test(path)) return false;
        seen.add(key);

        return true;
      })
      .map(({ short }) => short)
      .sort((a, b) => a.localeCompare(b));
  }

  async clear() {
    this.#folder.clear();
    this.#byName.clear();
    this.folderSize = 0;
    this.storedPaths = [];
    this.revision++;
    await storage.files.clear();
  }
}
