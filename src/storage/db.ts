const DB_NAME = 'AcademicHubDB';
const DB_VERSION = 3; // Upgraded for Phase 3 Research, Tutoring, Documents & Analytics

export const STORES = {
  CHATS: 'chats',
  MESSAGES: 'messages',
  SAVED: 'saved',
  SETTINGS: 'settings',
  NOTES: 'notes',
  MCQ_SETS: 'mcqSets',
  QUIZ_ATTEMPTS: 'quizAttempts',
  FLASHCARD_DECKS: 'flashcardDecks',
  MATH_SOLUTIONS: 'mathSolutions',
  CODING_RESULTS: 'codingResults',
  STUDY_PLANS: 'studyPlans',
  STUDY_SESSIONS: 'studySessions',
  // Phase 3 Stores
  RESEARCH_SESSIONS: 'researchSessions',
  RESEARCH_SOURCES: 'researchSources',
  TEACH_SESSIONS: 'teachSessions',
  EXAM_ATTEMPTS: 'examAttempts',
  DOCUMENTS: 'documents',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

export function getDB(): Promise<IDBDatabase> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('IndexedDB is only supported in browser'));
  }

  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Phase 1 Stores (Preserved intact)
        if (!db.objectStoreNames.contains(STORES.CHATS)) {
          const chatStore = db.createObjectStore(STORES.CHATS, { keyPath: 'chatId' });
          chatStore.createIndex('updatedAt', 'updatedAt', { unique: false });
          chatStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.MESSAGES)) {
          const msgStore = db.createObjectStore(STORES.MESSAGES, { keyPath: 'messageId' });
          msgStore.createIndex('chatId', 'chatId', { unique: false });
          msgStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.SAVED)) {
          const savedStore = db.createObjectStore(STORES.SAVED, { keyPath: 'savedId' });
          savedStore.createIndex('createdAt', 'createdAt', { unique: false });
          savedStore.createIndex('chatId', 'chatId', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        }

        // Phase 2 Stores (New study tools)
        if (!db.objectStoreNames.contains(STORES.NOTES)) {
          const notesStore = db.createObjectStore(STORES.NOTES, { keyPath: 'id' });
          notesStore.createIndex('subject', 'subject', { unique: false });
          notesStore.createIndex('createdAt', 'createdAt', { unique: false });
          notesStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.MCQ_SETS)) {
          const mcqStore = db.createObjectStore(STORES.MCQ_SETS, { keyPath: 'id' });
          mcqStore.createIndex('subject', 'subject', { unique: false });
          mcqStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.QUIZ_ATTEMPTS)) {
          const quizStore = db.createObjectStore(STORES.QUIZ_ATTEMPTS, { keyPath: 'id' });
          quizStore.createIndex('subject', 'subject', { unique: false });
          quizStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.FLASHCARD_DECKS)) {
          const flashStore = db.createObjectStore(STORES.FLASHCARD_DECKS, { keyPath: 'id' });
          flashStore.createIndex('subject', 'subject', { unique: false });
          flashStore.createIndex('createdAt', 'createdAt', { unique: false });
          flashStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.MATH_SOLUTIONS)) {
          const mathStore = db.createObjectStore(STORES.MATH_SOLUTIONS, { keyPath: 'id' });
          mathStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.CODING_RESULTS)) {
          const codeStore = db.createObjectStore(STORES.CODING_RESULTS, { keyPath: 'id' });
          codeStore.createIndex('language', 'language', { unique: false });
          codeStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.STUDY_PLANS)) {
          const planStore = db.createObjectStore(STORES.STUDY_PLANS, { keyPath: 'id' });
          planStore.createIndex('createdAt', 'createdAt', { unique: false });
          planStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.STUDY_SESSIONS)) {
          const sessionStore = db.createObjectStore(STORES.STUDY_SESSIONS, { keyPath: 'id' });
          sessionStore.createIndex('planId', 'planId', { unique: false });
          sessionStore.createIndex('date', 'date', { unique: false });
          sessionStore.createIndex('status', 'status', { unique: false });
          sessionStore.createIndex('subject', 'subject', { unique: false });
        }

        // Phase 3 Stores (Research, Teach Me, Exams, Documents)
        if (!db.objectStoreNames.contains(STORES.RESEARCH_SESSIONS)) {
          const researchStore = db.createObjectStore(STORES.RESEARCH_SESSIONS, { keyPath: 'id' });
          researchStore.createIndex('createdAt', 'createdAt', { unique: false });
          researchStore.createIndex('updatedAt', 'updatedAt', { unique: false });
          researchStore.createIndex('subject', 'subject', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.RESEARCH_SOURCES)) {
          const sourceStore = db.createObjectStore(STORES.RESEARCH_SOURCES, { keyPath: 'id' });
          sourceStore.createIndex('savedAt', 'savedAt', { unique: false });
          sourceStore.createIndex('query', 'query', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.TEACH_SESSIONS)) {
          const teachStore = db.createObjectStore(STORES.TEACH_SESSIONS, { keyPath: 'id' });
          teachStore.createIndex('createdAt', 'createdAt', { unique: false });
          teachStore.createIndex('updatedAt', 'updatedAt', { unique: false });
          teachStore.createIndex('subject', 'subject', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.EXAM_ATTEMPTS)) {
          const examStore = db.createObjectStore(STORES.EXAM_ATTEMPTS, { keyPath: 'id' });
          examStore.createIndex('createdAt', 'createdAt', { unique: false });
          examStore.createIndex('subject', 'subject', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.DOCUMENTS)) {
          const docStore = db.createObjectStore(STORES.DOCUMENTS, { keyPath: 'id' });
          docStore.createIndex('createdAt', 'createdAt', { unique: false });
          docStore.createIndex('name', 'name', { unique: false });
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error || new Error('Failed to open AcademicHubDB'));
      };
    });
  }

  return dbPromise;
}

export async function clearAllAcademicDatabase(): Promise<void> {
  const db = await getDB();
  const allStoreNames = Object.values(STORES);

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(allStoreNames, 'readwrite');
    for (const storeName of allStoreNames) {
      if (db.objectStoreNames.contains(storeName)) {
        transaction.objectStore(storeName).clear();
      }
    }

    transaction.oncomplete = () => {
      try {
        localStorage.clear();
      } catch {
        // ignore
      }
      resolve();
    };

    transaction.onerror = () => {
      reject(transaction.error || new Error('Failed to clear database'));
    };
  });
}
