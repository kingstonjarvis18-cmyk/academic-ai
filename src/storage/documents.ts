import { getDB, STORES } from './db';
import { DocumentRecord } from '../types';

export async function saveDocument(doc: DocumentRecord): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.DOCUMENTS, 'readwrite');
    const store = transaction.objectStore(STORES.DOCUMENTS);
    const request = store.put(doc);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save document'));
  });
}

export async function getAllDocuments(): Promise<DocumentRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.DOCUMENTS, 'readonly');
    const store = transaction.objectStore(STORES.DOCUMENTS);
    const request = store.getAll();

    request.onsuccess = () => {
      const results = (request.result as DocumentRecord[]) || [];
      results.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
      resolve(results);
    };
    request.onerror = () => reject(request.error || new Error('Failed to fetch documents'));
  });
}

export async function getDocumentById(id: string): Promise<DocumentRecord | null> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.DOCUMENTS, 'readonly');
    const store = transaction.objectStore(STORES.DOCUMENTS);
    const request = store.get(id);

    request.onsuccess = () => resolve((request.result as DocumentRecord) || null);
    request.onerror = () => reject(request.error || new Error('Failed to get document'));
  });
}

export async function deleteDocument(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.DOCUMENTS, 'readwrite');
    const store = transaction.objectStore(STORES.DOCUMENTS);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to delete document'));
  });
}

export async function clearAllDocuments(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.DOCUMENTS, 'readwrite');
    const store = transaction.objectStore(STORES.DOCUMENTS);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to clear documents'));
  });
}
