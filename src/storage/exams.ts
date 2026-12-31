import { getDB, STORES } from './db';
import { ExamAttemptRecord } from '../types';

export async function saveExamAttempt(attempt: ExamAttemptRecord): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.EXAM_ATTEMPTS, 'readwrite');
    const store = transaction.objectStore(STORES.EXAM_ATTEMPTS);
    const request = store.put(attempt);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save exam attempt'));
  });
}

export async function getAllExamAttempts(): Promise<ExamAttemptRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.EXAM_ATTEMPTS, 'readonly');
    const store = transaction.objectStore(STORES.EXAM_ATTEMPTS);
    const request = store.getAll();

    request.onsuccess = () => {
      const results = (request.result as ExamAttemptRecord[]) || [];
      results.sort((a, b) => b.createdAt - a.createdAt);
      resolve(results);
    };
    request.onerror = () => reject(request.error || new Error('Failed to fetch exam attempts'));
  });
}

export async function getExamAttemptById(id: string): Promise<ExamAttemptRecord | null> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.EXAM_ATTEMPTS, 'readonly');
    const store = transaction.objectStore(STORES.EXAM_ATTEMPTS);
    const request = store.get(id);

    request.onsuccess = () => resolve((request.result as ExamAttemptRecord) || null);
    request.onerror = () => reject(request.error || new Error('Failed to get exam attempt'));
  });
}

export async function deleteExamAttempt(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.EXAM_ATTEMPTS, 'readwrite');
    const store = transaction.objectStore(STORES.EXAM_ATTEMPTS);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to delete exam attempt'));
  });
}

export async function clearAllExamAttempts(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.EXAM_ATTEMPTS, 'readwrite');
    const store = transaction.objectStore(STORES.EXAM_ATTEMPTS);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to clear exam attempts'));
  });
}
