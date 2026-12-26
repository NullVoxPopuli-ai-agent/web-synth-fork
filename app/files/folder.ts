/** The parts of the File System Access API that TypeScript does not know yet */
interface PermissionOptions {
  mode: "read" | "readwrite";
}

interface FolderHandle extends FileSystemDirectoryHandle {
  // OPFS and older browsers do not have these
  queryPermission?: (options: PermissionOptions) => Promise<PermissionState>;
  requestPermission?: (options: PermissionOptions) => Promise<PermissionState>;
}

interface Pickers {
  showDirectoryPicker?: (options: { id: string; mode: "read" }) => Promise<FolderHandle>;
  showSaveFilePicker?: (options: {
    id: string;
    suggestedName: string;
    startIn?: FileSystemHandle;
    types: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<FileSystemFileHandle>;
}

export type { FolderHandle };

export interface DiskFile {
  /** From the picked folder on, with its name */
  path: string;
  open: () => Promise<File>;
}

// looked up at each use, because tests take them away
const pickers = () => window as unknown as Pickers;

/** Chrome and Edge can open a folder on the disk. The others can only read its files once. */
export const canOpenFolders = () => pickers().showDirectoryPicker !== undefined;

export const isCancelled = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

/** The browser asks the user which folder. Returns undefined when they changed their mind. */
export async function pickFolder() {
  try {
    return await pickers().showDirectoryPicker?.({ id: "serum", mode: "read" });
  } catch (error) {
    if (isCancelled(error)) return;
    throw error;
  }
}

/** Whether the page may still read a folder from an earlier visit, without asking */
export const isAllowed = async (folder: FolderHandle) =>
  (await (folder.queryPermission?.({ mode: "read" }) ?? "granted")) === "granted";

/** Only after a click, because the browser can ask the user */
export const askAgain = async (folder: FolderHandle) =>
  (await (folder.requestPermission?.({ mode: "read" }) ?? "granted")) === "granted";

/** Finds all files of a folder and of the folders inside of it. It does not read them yet. */
export async function filesIn(folder: FolderHandle, parent = ""): Promise<DiskFile[]> {
  const path = `${parent}${folder.name}/`;
  const files: DiskFile[] = [];
  const inside: Promise<DiskFile[]>[] = [];

  for await (const child of folder.values()) {
    if (child instanceof FileSystemDirectoryHandle) inside.push(filesIn(child, path));
    else if (child instanceof FileSystemFileHandle)
      files.push({ path: `${path}${child.name}`, open: () => child.getFile() });
  }

  return [...files, ...(await Promise.all(inside)).flat()];
}

/** Writes a file where the user wants it. Returns false in a browser that cannot do that. */
export async function saveToDisk(
  bytes: Uint8Array<ArrayBuffer>,
  suggestedName: string,
  startIn?: FileSystemHandle,
) {
  const { showSaveFilePicker } = pickers();

  if (!showSaveFilePicker) return false;

  try {
    const file = await showSaveFilePicker.call(window, {
      id: "serum-export",
      suggestedName,
      ...(startIn && { startIn }),
      types: [
        { description: "Serum 2 preset", accept: { "application/octet-stream": [".SerumPreset"] } },
      ],
    });
    const stream = await file.createWritable();

    await stream.write(bytes);
    await stream.close();
  } catch (error) {
    if (!isCancelled(error)) throw error;
  }

  return true;
}
