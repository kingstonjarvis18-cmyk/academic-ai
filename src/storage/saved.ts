import { getDB, STORES } from './db';
import { SavedItem } from '../types';

export async function getAllSaved(): Promise<SavedItem[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SAVED, 'readonly');
    const store = transaction.objectStore(STORES.SAVED);
    const index = store.index('createdAt');
    const request = index.getAll();

    request.onsuccess = () => {
      const items: SavedItem[] = request.result || [];
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };

    request.onerror = () => {
      reject(request.error || new Error('Failed to load saved items'));
    };
  });
}

export async function saveAnswer(item: SavedItem): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SAVED, 'readwrite');
    const store = transaction.objectStore(STORES.SAVED);
    const request = store.put(item);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save answer'));
  });
}

export async function deleteSaved(savedId: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SAVED, 'readwrite');
    const store = transaction.objectStore(STORES.SAVED);
    const request = store.delete(savedId);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to delete saved answer'));
  });
}

export async function isMessageSaved(messageId: string): Promise<boolean> {
  const all = await getAllSaved();
  return all.some((item) => item.messageId === messageId);
}
