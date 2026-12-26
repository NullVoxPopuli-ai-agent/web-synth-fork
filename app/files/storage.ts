export interface StoredPreset {
  id: string;
  name: string;
  author: string;
  /** Where it was in the uploaded folder */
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

const wait = <Value>(request: IDBRequest<Value>) =>
  new Promise<Value>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("The browser storage failed"));
  });

async function withStore<Value>(
  name: "presets" | "files",
  mode: IDBTransactionMode,
  use: (store: IDBObjectStore) => IDBRequest<Value>,
) {
  const opening = indexedDB.open(DATABASE, 1);

  opening.onupgradeneeded = () => {
    opening.result.createObjectStore("presets", { keyPath: "id" });
    opening.result.createObjectStore("files", { keyPath: "path" });
  };

  const database = await wait(opening);

  try {
    return await wait(use(database.transaction(name, mode).objectStore(name)));
  } finally {
    database.close();
  }
}

/** Everything the user uploads stays in the browser. Nothing is sent anywhere. */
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
};
