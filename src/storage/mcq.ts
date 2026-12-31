import { getDB, STORES } from './db';
import { MCQSet } from '../types';

export async function saveMCQSet(mcqSet: MCQSet): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MCQ_SETS, 'readwrite');
    const store = tx.objectStore(STORES.MCQ_SETS);
    const req = store.put(mcqSet);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save MCQ set'));
  });
}

export async function getMCQSetById(id: string): Promise<MCQSet | undefined> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MCQ_SETS, 'readonly');
    const store = tx.objectStore(STORES.MCQ_SETS);
    const req = store.get(id);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to get MCQ set'));
  });
}

export async function getAllMCQSets(): Promise<MCQSet[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MCQ_SETS, 'readonly');
    const store = tx.objectStore(STORES.MCQ_SETS);
    const req = store.getAll();

    req.onsuccess = () => {
      const sets: MCQSet[] = req.result || [];
      sets.sort((a, b) => b.createdAt - a.createdAt);
      resolve(sets);
    };
    req.onerror = () => reject(req.error || new Error('Failed to get MCQ sets'));
  });
}

export async function deleteMCQSet(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MCQ_SETS, 'readwrite');
    const store = tx.objectStore(STORES.MCQ_SETS);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete MCQ set'));
  });
}

export async function clearAllMCQSets(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.MCQ_SETS, 'readwrite');
    const store = tx.objectStore(STORES.MCQ_SETS);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to clear MCQ sets'));
  });
}
