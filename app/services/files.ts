import { tracked } from "@glimmer/tracking";
import Service from "@ember/service";

import {
  askAgain,
  type DiskFile,
  filesIn,
  type FolderHandle,
  isAllowed,
  pickFolder,
} from "#files/folder.ts";
import { storage } from "#files/storage.ts";

import type { FileKind, FileReference } from "#serum/document.ts";

export interface PickedFile {
  /** With its folders, when it came with a whole folder */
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
 * Presets only have the names of their files. In Chrome and Edge, the app reads them from the user's
 * Serum folder on the disk when a preset needs them, and remembers where the folder is.
 *
 * Other browsers only let a page read a folder once. There, the files that presets need are kept in the
 * storage of the browser. The rest is gone when the page closes, because Serum's library is large.
 */
export default class FilesService extends Service {
  @tracked folderSize = 0;
  /** Goes up when there are new files */
  @tracked revision = 0;
  @tracked storedPaths: readonly string[] = [];

  /** The folder on the disk that the app can read now */
  @tracked folder: FolderHandle | undefined;
  /** One from an earlier visit, which the browser only opens again after a click */
  @tracked lockedFolder: FolderHandle | undefined;

  #folder = new Map<string, DiskFile & { isOnDisk: boolean }>();
  #byName = new Map<string, string[]>();

  async load() {
    try {
      this.storedPaths = (await storage.files.paths()).map(String);
    } catch {
      // without storage, files last until the page closes
    }
  }

  /** Opens the folder of the last visit. Returns its files, when the browser allows it. */
  async openLast() {
    const folder = await storage.folder.get().catch(() => undefined);

    if (!folder || this.isDestroying) return;

    if (await isAllowed(folder)) return this.#open(folder);
    if (!this.isDestroying) this.lockedFolder = folder;
  }

  /** The same after a click, when the browser wants to ask the user first */
  async unlock() {
    const folder = this.lockedFolder;

    if (folder && (await askAgain(folder))) return this.#open(folder);
  }

  /** Asks the user for a folder. Returns its files, or undefined when they picked none. */
  async pick() {
    const folder = await pickFolder();

    if (!folder) return;

    const files = await this.#open(folder);

    // without storage, it has to be picked again next time
    if (files) await storage.folder.put(folder).catch(() => undefined);

    return files;
  }

  async #open(folder: FolderHandle) {
    const files = await filesIn(folder);

    if (this.isDestroying) return;

    for (const [key, { isOnDisk }] of this.#folder) if (isOnDisk) this.#folder.delete(key);
    this.#add(files, true);
    this.folder = folder;
    this.lockedFolder = undefined;

    return files;
  }

  add(files: PickedFile[]) {
    this.#add(
      files.map(({ path, file }) => ({ path, open: () => Promise.resolve(file) })),
      false,
    );
  }

  #add(files: DiskFile[], isOnDisk: boolean) {
    for (const { path, open } of files) {
      if (!SOUND_FILE.test(path)) continue;

      const key = normal(path);
      const name = nameOf(key);
      const known = this.#byName.get(name) ?? [];

      if (!known.includes(key)) this.#byName.set(name, [...known, key]);
      this.#folder.set(key, { path, open, isOnDisk });
    }

    this.folderSize = this.#folder.size;
    this.revision++;
  }

  #search(path: string) {
    const wanted = normal(path);
    const candidates = (this.#byName.get(nameOf(wanted)) ?? []).filter((key) =>
      this.#folder.has(key),
    );
    const exact = candidates.find((key) => key === wanted || key.endsWith(`/${wanted}`));
    // the folders can differ, but with one file of that name there is no doubt
    const key = exact ?? (candidates.length === 1 ? candidates[0] : undefined);

    return key === undefined ? undefined : this.#folder.get(key);
  }

  /** Looks in the folder, and then in what the browser kept */
  async find(path: string): Promise<Blob | undefined> {
    const key = normal(path);
    const inFolder = this.#search(path);

    if (inFolder) {
      try {
        const file = await inFolder.open();

        // there is no need for a copy of what stays on the disk
        if (!inFolder.isOnDisk) await this.#keep(key, file);

        return file;
      } catch {
        // it was moved or deleted since the folder was opened
      }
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
    this.folder = undefined;
    this.lockedFolder = undefined;
    this.revision++;
    await storage.files.clear();
    await storage.folder.clear();
  }
}
