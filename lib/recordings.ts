/** Ghi âm phần Nói. Chỉ nằm trong trình duyệt này (IndexedDB), không gửi đi đâu. */
export type Clip = { question: string; blob: Blob; seconds: number };
export type Recording = { id: string; set: string; at: string; title: string; clips: Clip[] };

const STORE = "ban-ghi";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("luyen-noi", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" }).createIndex("set", "set");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export const saveRecording = (recording: Recording) => run("readwrite", (store) => store.put(recording));
export const deleteRecording = (id: string) => run("readwrite", (store) => store.delete(id));
/** Mới nhất đứng trước. */
export const listRecordings = async (set: string) =>
  (await run<Recording[]>("readonly", (store) => store.index("set").getAll(set))).sort((a, b) => b.at.localeCompare(a.at));
