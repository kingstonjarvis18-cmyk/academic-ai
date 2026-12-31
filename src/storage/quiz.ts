import { getDB, STORES } from './db';
import { QuizAttempt } from '../types';

export async function saveQuizAttempt(attempt: QuizAttempt): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.QUIZ_ATTEMPTS, 'readwrite');
    const store = tx.objectStore(STORES.QUIZ_ATTEMPTS);
    const req = store.put(attempt);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save quiz attempt'));
  });
}

export async function getAllQuizAttempts(): Promise<QuizAttempt[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.QUIZ_ATTEMPTS, 'readonly');
    const store = tx.objectStore(STORES.QUIZ_ATTEMPTS);
    const req = store.getAll();

    req.onsuccess = () => {
      const attempts: QuizAttempt[] = req.result || [];
      attempts.sort((a, b) => b.createdAt - a.createdAt);
      resolve(attempts);
    };
    req.onerror = () => reject(req.error || new Error('Failed to get quiz attempts'));
  });
}

export async function deleteQuizAttempt(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.QUIZ_ATTEMPTS, 'readwrite');
    const store = tx.objectStore(STORES.QUIZ_ATTEMPTS);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete quiz attempt'));
  });
}

export async function clearAllQuizAttempts(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.QUIZ_ATTEMPTS, 'readwrite');
    const store = tx.objectStore(STORES.QUIZ_ATTEMPTS);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to clear quiz attempts'));
  });
}
