const DB_NAME = 'pc-shop-mgmt'
const STORE = 'kv'
let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1)
      req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'))
      req.onsuccess = () => resolve(req.result)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE)
        }
      }
    })
  }
  return dbPromise
}

export async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const store = tx.objectStore(STORE)
    const req = store.get(key)
    req.onerror = () => reject(req.error ?? new Error('idb get'))
    req.onsuccess = () => resolve(req.result as T | undefined)
  })
}

/**
 * Pinia/Vue wrap store state in reactive Proxies. IndexedDB `put` uses the
 * structured clone algorithm, which throws DataCloneError on Proxy objects.
 * Round-tripping through JSON yields plain cloneable data (dates stay strings as stored).
 */
function toIdbPayload(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value))
}

export async function idbSet(key: string, value: unknown): Promise<void> {
  const db = await openDb()
  const payload = toIdbPayload(value)
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.onerror = () => reject(tx.error ?? new Error('idb set'))
    tx.oncomplete = () => resolve()
    tx.objectStore(STORE).put(payload, key)
  })
}
