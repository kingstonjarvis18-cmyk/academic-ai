import { getDB, STORES } from './db';
import { TeachSessionRecord } from '../types';

export async function saveTeachSession(session: TeachSessionRecord): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.TEACH_SESSIONS, 'readwrite');
    const store = transaction.objectStore(STORES.TEACH_SESSIONS);
    const request = store.put(session);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save Teach Me session'));
  });
}

export async function getAllTeachSessions(): Promise<TeachSessionRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.TEACH_SESSIONS, 'readonly');
    const store = transaction.objectStore(STORES.TEACH_SESSIONS);
    const request = store.getAll();

    request.onsuccess = () => {
      const results = (request.result as TeachSessionRecord[]) || [];
      results.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
      resolve(results);
    };
    request.onerror = () => reject(request.error || new Error('Failed to fetch Teach Me sessions'));
  });
}

export async function getTeachSessionById(id: string): Promise<TeachSessionRecord | null> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.TEACH_SESSIONS, 'readonly');
    const store = transaction.objectStore(STORES.TEACH_SESSIONS);
    const request = store.get(id);

    request.onsuccess = () => resolve((request.result as TeachSessionRecord) || null);
    request.onerror = () => reject(request.error || new Error('Failed to get Teach Me session'));
  });
}

export async function deleteTeachSession(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.TEACH_SESSIONS, 'readwrite');
    const store = transaction.objectStore(STORES.TEACH_SESSIONS);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to delete Teach Me session'));
  });
}

export async function clearAllTeachSessions(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.TEACH_SESSIONS, 'readwrite');
    const store = transaction.objectStore(STORES.TEACH_SESSIONS);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to clear Teach Me sessions'));
  });
}
