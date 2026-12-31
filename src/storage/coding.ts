import { getDB, STORES } from './db';
import { CodingResultRecord } from '../types';

export async function saveCodingResult(record: CodingResultRecord): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.CODING_RESULTS, 'readwrite');
    const store = tx.objectStore(STORES.CODING_RESULTS);
    const req = store.put(record);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save coding result'));
  });
}

export async function getAllCodingResults(): Promise<CodingResultRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.CODING_RESULTS, 'readonly');
    const store = tx.objectStore(STORES.CODING_RESULTS);
    const req = store.getAll();

    req.onsuccess = () => {
      const list: CodingResultRecord[] = req.result || [];
      list.sort((a, b) => b.createdAt - a.createdAt);
      resolve(list);
    };
    req.onerror = () => reject(req.error || new Error('Failed to get coding results'));
  });
}

export async function deleteCodingResult(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.CODING_RESULTS, 'readwrite');
    const store = tx.objectStore(STORES.CODING_RESULTS);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete coding result'));
  });
}

export async function clearAllCodingResults(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.CODING_RESULTS, 'readwrite');
    const store = tx.objectStore(STORES.CODING_RESULTS);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to clear coding results'));
  });
}
