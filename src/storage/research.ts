import { getDB, STORES } from './db';
import { ResearchSessionRecord, ResearchSourceItem } from '../types';

// Research Sessions CRUD
export async function saveResearchSession(session: ResearchSessionRecord): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SESSIONS, 'readwrite');
    const store = transaction.objectStore(STORES.RESEARCH_SESSIONS);
    const request = store.put(session);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save research session'));
  });
}

export async function getAllResearchSessions(): Promise<ResearchSessionRecord[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SESSIONS, 'readonly');
    const store = transaction.objectStore(STORES.RESEARCH_SESSIONS);
    const request = store.getAll();

    request.onsuccess = () => {
      const results = (request.result as ResearchSessionRecord[]) || [];
      results.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
      resolve(results);
    };
    request.onerror = () => reject(request.error || new Error('Failed to fetch research sessions'));
  });
}

export async function getResearchSessionById(id: string): Promise<ResearchSessionRecord | null> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SESSIONS, 'readonly');
    const store = transaction.objectStore(STORES.RESEARCH_SESSIONS);
    const request = store.get(id);

    request.onsuccess = () => resolve((request.result as ResearchSessionRecord) || null);
    request.onerror = () => reject(request.error || new Error('Failed to get research session'));
  });
}

export async function deleteResearchSession(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SESSIONS, 'readwrite');
    const store = transaction.objectStore(STORES.RESEARCH_SESSIONS);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to delete research session'));
  });
}

export async function clearAllResearchSessions(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SESSIONS, 'readwrite');
    const store = transaction.objectStore(STORES.RESEARCH_SESSIONS);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to clear research sessions'));
  });
}

// Research Sources CRUD
export async function saveResearchSource(source: ResearchSourceItem): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SOURCES, 'readwrite');
    const store = transaction.objectStore(STORES.RESEARCH_SOURCES);
    const request = store.put({
      ...source,
      savedAt: source.savedAt || Date.now(),
    });

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save research source'));
  });
}

export async function getAllResearchSources(): Promise<ResearchSourceItem[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SOURCES, 'readonly');
    const store = transaction.objectStore(STORES.RESEARCH_SOURCES);
    const request = store.getAll();

    request.onsuccess = () => {
      const results = (request.result as ResearchSourceItem[]) || [];
      results.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      resolve(results);
    };
    request.onerror = () => reject(request.error || new Error('Failed to fetch research sources'));
  });
}

export async function deleteResearchSource(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SOURCES, 'readwrite');
    const store = transaction.objectStore(STORES.RESEARCH_SOURCES);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to delete research source'));
  });
}

export async function clearAllResearchSources(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.RESEARCH_SOURCES, 'readwrite');
    const store = transaction.objectStore(STORES.RESEARCH_SOURCES);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to clear research sources'));
  });
}
