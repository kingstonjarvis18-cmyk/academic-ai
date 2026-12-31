import { getDB, STORES } from './db';
import { NoteItem } from '../types';

export async function saveNote(note: NoteItem): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.NOTES, 'readwrite');
    const store = tx.objectStore(STORES.NOTES);
    const req = store.put(note);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save note'));
  });
}

export async function getNoteById(id: string): Promise<NoteItem | undefined> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.NOTES, 'readonly');
    const store = tx.objectStore(STORES.NOTES);
    const req = store.get(id);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to get note'));
  });
}

export async function getAllNotes(): Promise<NoteItem[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.NOTES, 'readonly');
    const store = tx.objectStore(STORES.NOTES);
    const req = store.getAll();

    req.onsuccess = () => {
      const notes: NoteItem[] = req.result || [];
      // Sort newest first
      notes.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(notes);
    };
    req.onerror = () => reject(req.error || new Error('Failed to get notes'));
  });
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.NOTES, 'readwrite');
    const store = tx.objectStore(STORES.NOTES);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete note'));
  });
}

export async function clearAllNotes(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.NOTES, 'readwrite');
    const store = tx.objectStore(STORES.NOTES);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to clear notes'));
  });
}
