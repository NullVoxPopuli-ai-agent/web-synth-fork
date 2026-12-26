import type { FolderHandle } from "./folder.ts";

export interface StoredPreset {
  id: string;
  name: string;
  author: string;
  /** Where it was in the folder that it came from */
  folder: string;
  tags: string[];
  addedAt: number;
  bytes: Uint8Array<ArrayBuffer>;
}

export interface StoredFile {
  /** Like a preset writes it, but in lower case */
  path: string;
  file: Blob;
}

const DATABASE = "web-synth";
const SERUM = "serum";

const wait = <Value>(request: IDBRequest<Value>) =>
  new Promise<Value>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("The browser storage failed"));
  });

async function withStore<Value>(
  name: "presets" | "files" | "folders",
  mode: IDBTransactionMode,
  use: (store: IDBObjectStore) => IDBRequest<Value>,
) {
  const opening = indexedDB.open(DATABASE, 2);

  opening.onupgradeneeded = () => {
    const { result } = opening;

    if (!result.objectStoreNames.contains("presets")) {
      result.createObjectStore("presets", { keyPath: "id" });
      result.createObjectStore("files", { keyPath: "path" });
    }

    result.createObjectStore("folders");
  };

  const database = await wait(opening);

  try {
    return await wait(use(database.transaction(name, mode).objectStore(name)));
  } finally {
    database.close();
  }
}

/** Keeps things in this browser, on this computer. Nothing is sent anywhere. */
export const storage = {
  presets: {
    all: () =>
      withStore("presets", "readonly", (store) => store.getAll() as IDBRequest<StoredPreset[]>),
    put: (preset: StoredPreset) => withStore("presets", "readwrite", (store) => store.put(preset)),
    remove: (id: string) => withStore("presets", "readwrite", (store) => store.delete(id)),
    clear: () => withStore("presets", "readwrite", (store) => store.clear()),
  },
  files: {
    get: (path: string) =>
      withStore(
        "files",
        "readonly",
        (store) => store.get(path) as IDBRequest<StoredFile | undefined>,
      ),
    paths: () => withStore("files", "readonly", (store) => store.getAllKeys()),
    put: (file: StoredFile) => withStore("files", "readwrite", (store) => store.put(file)),
    clear: () => withStore("files", "readwrite", (store) => store.clear()),
  },
  /** Only where the folder is, and not what is in it */
  folder: {
    get: () =>
      withStore(
        "folders",
        "readonly",
        (store) => store.get(SERUM) as IDBRequest<FolderHandle | undefined>,
      ),
    put: (folder: FolderHandle) =>
      withStore("folders", "readwrite", (store) => store.put(folder, SERUM)),
    clear: () => withStore("folders", "readwrite", (store) => store.clear()),
  },
};
