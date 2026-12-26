import { modifier } from "ember-modifier";

import type { UploadedFile } from "#services/files.ts";

export const fromFiles = (files: Iterable<File>): UploadedFile[] =>
  [...files].map((file) => ({ path: file.webkitRelativePath || file.name, file }));

function readEntry(entry: FileSystemEntry): Promise<UploadedFile[]> {
  if (entry instanceof FileSystemFileEntry) {
    return new Promise((resolve, reject) => {
      entry.file((file) => resolve([{ path: entry.fullPath.replace(/^\//, ""), file }]), reject);
    });
  }

  if (!(entry instanceof FileSystemDirectoryEntry)) return Promise.resolve([]);

  const reader = entry.createReader();

  // it gives at most 100 at a time, so ask until there are none left
  const readAll = async (): Promise<FileSystemEntry[]> => {
    const some = await new Promise<FileSystemEntry[]>((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });

    return some.length > 0 ? [...some, ...(await readAll())] : [];
  };

  return readAll().then(async (entries) => (await Promise.all(entries.map(readEntry))).flat());
}

/** All files of a drop, also the ones inside of folders */
export async function fromDrop(data: DataTransfer): Promise<UploadedFile[]> {
  // the browser empties the list after the event, so read it before the first await
  const entries = [...data.items].map((item) => item.webkitGetAsEntry());
  const files = [...data.files];

  if (entries.every((entry) => entry === null)) return fromFiles(files);

  return (await Promise.all(entries.filter((entry) => entry !== null).map(readEntry))).flat();
}

export function download(bytes: Uint8Array<ArrayBuffer>, name: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
  const link = document.createElement("a");

  link.href = url;
  link.download = name;
  link.click();
  // the download starts after this task
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Makes a file input choose a whole folder. The types for templates do not know the attribute. */
export const pickFolder = modifier((input: HTMLInputElement) => {
  input.webkitdirectory = true;
});
