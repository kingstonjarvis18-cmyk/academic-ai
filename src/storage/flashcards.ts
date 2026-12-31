import { getDB, STORES } from './db';
import { FlashcardDeck } from '../types';

export async function saveFlashcardDeck(deck: FlashcardDeck): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.FLASHCARD_DECKS, 'readwrite');
    const store = tx.objectStore(STORES.FLASHCARD_DECKS);
    const req = store.put(deck);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save flashcard deck'));
  });
}

export async function getFlashcardDeckById(id: string): Promise<FlashcardDeck | undefined> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.FLASHCARD_DECKS, 'readonly');
    const store = tx.objectStore(STORES.FLASHCARD_DECKS);
    const req = store.get(id);

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to get flashcard deck'));
  });
}

export async function getAllFlashcardDecks(): Promise<FlashcardDeck[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.FLASHCARD_DECKS, 'readonly');
    const store = tx.objectStore(STORES.FLASHCARD_DECKS);
    const req = store.getAll();

    req.onsuccess = () => {
      const decks: FlashcardDeck[] = req.result || [];
      decks.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(decks);
    };
    req.onerror = () => reject(req.error || new Error('Failed to get flashcard decks'));
  });
}

export async function deleteFlashcardDeck(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.FLASHCARD_DECKS, 'readwrite');
    const store = tx.objectStore(STORES.FLASHCARD_DECKS);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete flashcard deck'));
  });
}

export async function clearAllFlashcardDecks(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES.FLASHCARD_DECKS, 'readwrite');
    const store = tx.objectStore(STORES.FLASHCARD_DECKS);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to clear flashcard decks'));
  });
}
