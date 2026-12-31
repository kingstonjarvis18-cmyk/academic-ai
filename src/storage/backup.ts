import { getDB, STORES } from './db';
import { getAllChats, saveChat } from './chats';
import { getAllMessages, saveMessage } from './messages';
import { getAllSaved, saveAnswer } from './saved';
import { getSettings, saveSettings } from './settings';
import { getAllNotes, saveNote, clearAllNotes } from './notes';
import { getAllMCQSets, saveMCQSet, clearAllMCQSets } from './mcq';
import { getAllQuizAttempts, saveQuizAttempt, clearAllQuizAttempts } from './quiz';
import { getAllFlashcardDecks, saveFlashcardDeck, clearAllFlashcardDecks } from './flashcards';
import { getAllMathSolutions, saveMathSolution, clearAllMathSolutions } from './math';
import { getAllCodingResults, saveCodingResult, clearAllCodingResults } from './coding';
import { getAllStudyPlans, getAllStudySessions, saveStudyPlan, clearAllStudyPlans } from './planner';
import {
  getAllResearchSessions,
  getAllResearchSources,
  saveResearchSession,
  saveResearchSource,
  clearAllResearchSessions,
  clearAllResearchSources,
} from './research';
import { getAllTeachSessions, saveTeachSession, clearAllTeachSessions } from './teaching';
import { getAllExamAttempts, saveExamAttempt, clearAllExamAttempts } from './exams';
import { getAllDocuments, saveDocument, clearAllDocuments } from './documents';
import {
  BackupData,
  BackupDataV1,
  BackupDataV2,
  BackupDataV3,
  Chat,
  Message,
  SavedItem,
  NoteItem,
  MCQSet,
  QuizAttempt,
  FlashcardDeck,
  MathSolutionRecord,
  CodingResultRecord,
  StudyPlanRecord,
  ResearchSessionRecord,
  ResearchSourceItem,
  TeachSessionRecord,
  ExamAttemptRecord,
  DocumentRecord,
} from '../types';

export async function exportAllData(): Promise<BackupDataV3> {
  const [
    chats,
    messages,
    saved,
    settings,
    notes,
    mcqSets,
    quizAttempts,
    flashcardDecks,
    mathSolutions,
    codingResults,
    studyPlans,
    studySessions,
    researchSessions,
    researchSources,
    teachSessions,
    examAttempts,
    documents,
  ] = await Promise.all([
    getAllChats(),
    getAllMessages(),
    getAllSaved(),
    getSettings(),
    getAllNotes(),
    getAllMCQSets(),
    getAllQuizAttempts(),
    getAllFlashcardDecks(),
    getAllMathSolutions(),
    getAllCodingResults(),
    getAllStudyPlans(),
    getAllStudySessions(),
    getAllResearchSessions(),
    getAllResearchSources(),
    getAllTeachSessions(),
    getAllExamAttempts(),
    getAllDocuments(),
  ]);

  // Export document metadata only to prevent huge JSON file sizes
  const documentMetadata = documents.map((doc) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { extractedText, ...meta } = doc;
    return meta;
  });

  return {
    app: 'Academic Hub AI',
    version: 3,
    exportedAt: new Date().toISOString(),
    chats,
    messages,
    saved,
    settings,
    notes,
    mcqSets,
    quizAttempts,
    flashcardDecks,
    mathSolutions,
    codingResults,
    studyPlans,
    studySessions,
    researchSessions,
    researchSources,
    teachSessions,
    examAttempts,
    documents: documentMetadata,
  };
}

export async function downloadBackupFile(): Promise<void> {
  const data = await exportAllData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `academic-hub-backup-v3-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function validateBackupData(data: unknown): {
  valid: boolean;
  error?: string;
  data?: BackupData;
} {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'The uploaded file does not contain valid JSON data.' };
  }

  const backup = data as Record<string, unknown>;

  if (backup.app !== 'Academic Hub AI') {
    return { valid: false, error: 'Unrecognized backup file format. Expected Academic Hub AI backup.' };
  }

  if (backup.version !== 1 && backup.version !== 2 && backup.version !== 3) {
    return {
      valid: false,
      error: `Unsupported backup version (${backup.version}). Expected version 1, 2, or 3.`,
    };
  }

  if (!Array.isArray(backup.chats) || !Array.isArray(backup.messages) || !Array.isArray(backup.saved)) {
    return {
      valid: false,
      error: 'Invalid backup structure. Missing required chats, messages, or saved records.',
    };
  }

  return { valid: true, data: backup as unknown as BackupData };
}

export async function importBackupData(
  backup: BackupData,
  mode: 'merge' | 'replace'
): Promise<{
  importedChats: number;
  importedSaved: number;
  importedNotes: number;
  importedMCQs: number;
  importedFlashcards: number;
  importedPlans: number;
  importedResearch: number;
  importedTeaches: number;
  importedExams: number;
}> {
  if (mode === 'replace') {
    await clearAllLocalData();
  }

  let chatCount = 0;
  for (const chat of backup.chats) {
    if (chat && chat.chatId && chat.title) {
      await saveChat(chat as Chat);
      chatCount++;
    }
  }

  for (const msg of backup.messages) {
    if (msg && msg.messageId && msg.chatId && msg.content) {
      await saveMessage(msg as Message);
    }
  }

  let savedCount = 0;
  for (const item of backup.saved) {
    if (item && item.savedId && item.content) {
      await saveAnswer(item as SavedItem);
      savedCount++;
    }
  }

  if (backup.settings) {
    const current = await getSettings();
    await saveSettings({ ...current, ...backup.settings });
  }

  let noteCount = 0;
  let mcqCount = 0;
  let flashCount = 0;
  let planCount = 0;
  let researchCount = 0;
  let teachCount = 0;
  let examCount = 0;

  // Import Phase 2 data (present in v2 and v3)
  if (backup.version === 2 || backup.version === 3) {
    const v2or3 = backup as BackupDataV2 | BackupDataV3;

    if (Array.isArray(v2or3.notes)) {
      for (const note of v2or3.notes) {
        if (note && note.id && note.title) {
          await saveNote(note as NoteItem);
          noteCount++;
        }
      }
    }

    if (Array.isArray(v2or3.mcqSets)) {
      for (const set of v2or3.mcqSets) {
        if (set && set.id && set.title) {
          await saveMCQSet(set as MCQSet);
          mcqCount++;
        }
      }
    }

    if (Array.isArray(v2or3.quizAttempts)) {
      for (const attempt of v2or3.quizAttempts) {
        if (attempt && attempt.id) {
          await saveQuizAttempt(attempt as QuizAttempt);
        }
      }
    }

    if (Array.isArray(v2or3.flashcardDecks)) {
      for (const deck of v2or3.flashcardDecks) {
        if (deck && deck.id && deck.title) {
          await saveFlashcardDeck(deck as FlashcardDeck);
          flashCount++;
        }
      }
    }

    if (Array.isArray(v2or3.mathSolutions)) {
      for (const sol of v2or3.mathSolutions) {
        if (sol && sol.id && sol.problem) {
          await saveMathSolution(sol as MathSolutionRecord);
        }
      }
    }

    if (Array.isArray(v2or3.codingResults)) {
      for (const code of v2or3.codingResults) {
        if (code && code.id && code.code) {
          await saveCodingResult(code as CodingResultRecord);
        }
      }
    }

    if (Array.isArray(v2or3.studyPlans)) {
      for (const plan of v2or3.studyPlans) {
        if (plan && plan.id && plan.title) {
          await saveStudyPlan(plan as StudyPlanRecord);
          planCount++;
        }
      }
    }
  }

  // Import Phase 3 data (present in v3)
  if (backup.version === 3) {
    const v3 = backup as BackupDataV3;

    if (Array.isArray(v3.researchSessions)) {
      for (const rs of v3.researchSessions) {
        if (rs && rs.id && rs.title) {
          await saveResearchSession(rs as ResearchSessionRecord);
          researchCount++;
        }
      }
    }

    if (Array.isArray(v3.researchSources)) {
      for (const src of v3.researchSources) {
        if (src && src.id && src.url) {
          await saveResearchSource(src as ResearchSourceItem);
        }
      }
    }

    if (Array.isArray(v3.teachSessions)) {
      for (const ts of v3.teachSessions) {
        if (ts && ts.id && ts.topic) {
          await saveTeachSession(ts as TeachSessionRecord);
          teachCount++;
        }
      }
    }

    if (Array.isArray(v3.examAttempts)) {
      for (const ea of v3.examAttempts) {
        if (ea && ea.id && ea.examName) {
          await saveExamAttempt(ea as ExamAttemptRecord);
          examCount++;
        }
      }
    }

    if (Array.isArray(v3.documents)) {
      for (const doc of v3.documents) {
        if (doc && doc.id && doc.name) {
          await saveDocument({
            ...doc,
            extractedText: '', // Text needs re-upload or stays blank
            processingStatus: 'ready',
          } as DocumentRecord);
        }
      }
    }
  }

  return {
    importedChats: chatCount,
    importedSaved: savedCount,
    importedNotes: noteCount,
    importedMCQs: mcqCount,
    importedFlashcards: flashCount,
    importedPlans: planCount,
    importedResearch: researchCount,
    importedTeaches: teachCount,
    importedExams: examCount,
  };
}

export async function clearChatHistory(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORES.CHATS, STORES.MESSAGES], 'readwrite');
    transaction.objectStore(STORES.CHATS).clear();
    transaction.objectStore(STORES.MESSAGES).clear();

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Failed to clear chat history'));
  });
}

export async function clearSavedItems(): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SAVED, 'readwrite');
    transaction.objectStore(STORES.SAVED).clear();

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Failed to clear saved items'));
  });
}

// Granular clears
export {
  clearAllNotes,
  clearAllMCQSets,
  clearAllQuizAttempts,
  clearAllFlashcardDecks,
  clearAllMathSolutions,
  clearAllCodingResults,
  clearAllStudyPlans,
  clearAllResearchSessions,
  clearAllResearchSources,
  clearAllTeachSessions,
  clearAllExamAttempts,
  clearAllDocuments,
};

export async function clearAllLocalData(): Promise<void> {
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
    transaction.onerror = () => reject(transaction.error || new Error('Failed to clear all local data'));
  });
}
