import { getDB, STORES } from './db';
import { MathSolutionRecord } from '../types';

export async function saveMathSolution(record: MathSolutionRecord): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MATH_SOLUTIONS, 'readwrite');
    const store = tx.objectStore(STORES.MATH_SOLUTIONS);
    const req = store.put(record);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save math solution'));
  });
}

export async function getAllMathSolutions(): Promise<MathSolutionRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MATH_SOLUTIONS, 'readonly');
    const store = tx.objectStore(STORES.MATH_SOLUTIONS);
    const req = store.getAll();

    req.onsuccess = () => {
      const list: MathSolutionRecord[] = req.result || [];
      list.sort((a, b) => b.createdAt - a.createdAt);
      resolve(list);
    };
    req.onerror = () => reject(req.error || new Error('Failed to get math solutions'));
  });
}

export async function deleteMathSolution(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MATH_SOLUTIONS, 'readwrite');
    const store = tx.objectStore(STORES.MATH_SOLUTIONS);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete math solution'));
  });
}

export async function clearAllMathSolutions(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MATH_SOLUTIONS, 'readwrite');
    const store = tx.objectStore(STORES.MATH_SOLUTIONS);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to clear math solutions'));
  });
}
