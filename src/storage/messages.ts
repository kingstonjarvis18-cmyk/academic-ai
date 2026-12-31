import { getDB, STORES } from './db';
import { Message } from '../types';

export async function getMessagesByChatId(chatId: string): Promise<Message[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.MESSAGES, 'readonly');
    const store = transaction.objectStore(STORES.MESSAGES);
    const index = store.index('chatId');
    const request = index.getAll(chatId);

    request.onsuccess = () => {
      const messages: Message[] = request.result || [];
      // Sort in ascending order of creation
      messages.sort((a, b) => a.createdAt - b.createdAt);
      resolve(messages);
    };

    request.onerror = () => {
      reject(request.error || new Error('Failed to load messages'));
    };
  });
}

export async function saveMessage(message: Message): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.MESSAGES, 'readwrite');
    const store = transaction.objectStore(STORES.MESSAGES);
    const request = store.put(message);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save message'));
  });
}

export async function deleteMessagesForChat(chatId: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.MESSAGES, 'readwrite');
    const store = transaction.objectStore(STORES.MESSAGES);
    const index = store.index('chatId');
    const request = index.openCursor(IDBKeyRange.only(chatId));

    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      } else {
        resolve();
      }
    };

    request.onerror = () => reject(request.error || new Error('Failed to delete messages for chat'));
  });
}

export async function getAllMessages(): Promise<Message[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.MESSAGES, 'readonly');
    const store = transaction.objectStore(STORES.MESSAGES);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error || new Error('Failed to retrieve all messages'));
  });
}
