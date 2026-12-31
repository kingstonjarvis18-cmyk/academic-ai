import { getDB, STORES } from './db';
import {
  QuizAttempt,
  MCQSet,
  FlashcardDeck,
  NoteItem,
  StudyPlanRecord,
  StudySessionRecord,
  TeachSessionRecord,
  ExamAttemptRecord,
  StudyAnalyticsData,
  WeakTopicInsight,
  StudyRecommendation,
} from '../types';

export async function computeStudyAnalytics(): Promise<StudyAnalyticsData> {
  const db = await getDB();

  // Helper to safely get all items from a store if exists
  const getStoreItems = <T>(storeName: string): Promise<T[]> => {
    return new Promise((resolve) => {
      if (!db.objectStoreNames.contains(storeName)) {
        resolve([]);
        return;
      }
      try {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as T[]) || []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  };

  const [
    quizAttempts,
    mcqSets,
    flashcardDecks,
    notes,
    studyPlans,
    studySessions,
    teachSessions,
    examAttempts,
  ] = await Promise.all([
    getStoreItems<QuizAttempt>(STORES.QUIZ_ATTEMPTS),
    getStoreItems<MCQSet>(STORES.MCQ_SETS),
    getStoreItems<FlashcardDeck>(STORES.FLASHCARD_DECKS),
    getStoreItems<NoteItem>(STORES.NOTES),
    getStoreItems<StudyPlanRecord>(STORES.STUDY_PLANS),
    getStoreItems<StudySessionRecord>(STORES.STUDY_SESSIONS),
    getStoreItems<TeachSessionRecord>(STORES.TEACH_SESSIONS),
    getStoreItems<ExamAttemptRecord>(STORES.EXAM_ATTEMPTS),
  ]);

  // 1. Quizzes & Exam calculations
  const totalQuizzesTaken = quizAttempts.length;
  let totalScore = 0;
  let totalMax = 0;

  quizAttempts.forEach((q) => {
    totalScore += q.score || 0;
    totalMax += q.totalQuestions || 0;
  });

  const averageQuizScore = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

  // 2. Flashcards
  let totalFlashcardsReviewed = 0;
  let totalFlashcardsMastered = 0;
  flashcardDecks.forEach((deck) => {
    if (Array.isArray(deck.cards)) {
      totalFlashcardsReviewed += deck.cards.length;
      totalFlashcardsMastered += deck.cards.filter(
        (c) => c.state === 'known' || c.status === 'mastered'
      ).length;
    }
  });

  // 3. Notes
  const totalNotesGenerated = notes.length;

  // 4. Planner
  let totalPlannerHours = 0;
  studyPlans.forEach((p) => {
    totalPlannerHours += p.dailyStudyHours || p.totalStudyHours || 0;
  });
  const completedPlannerSessions = studySessions.filter((s) => s.status === 'completed').length;

  // 5. Teach Me & Exams
  const totalTeachSessions = teachSessions.length;
  const totalExamsAttempted = examAttempts.length;

  // 6. Frequently studied subjects
  const subjectCountMap = new Map<string, number>();
  const addSubjectCount = (sub?: string) => {
    if (!sub || sub.trim() === '') return;
    const clean = sub.trim();
    subjectCountMap.set(clean, (subjectCountMap.get(clean) || 0) + 1);
  };

  quizAttempts.forEach((q) => addSubjectCount(q.subject));
  mcqSets.forEach((m) => addSubjectCount(m.subject));
  flashcardDecks.forEach((f) => addSubjectCount(f.subject));
  notes.forEach((n) => addSubjectCount(n.subject));
  studySessions.forEach((s) => addSubjectCount(s.subject));
  teachSessions.forEach((t) => addSubjectCount(t.subject));
  examAttempts.forEach((e) => addSubjectCount(e.subject));

  const frequentlyStudiedSubjects = Array.from(subjectCountMap.entries())
    .map(([subject, count]) => ({ subject, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // 7. Weak Topic Detection (Based on actual questions answered across quizzes & mock exams)
  // We require a minimum evidence threshold (at least 3 questions in that topic)
  interface TopicAccumulator {
    subject: string;
    topic: string;
    total: number;
    correct: number;
  }

  const topicMap = new Map<string, TopicAccumulator>();

  // Extract from exam attempts topic performance
  examAttempts.forEach((exam) => {
    if (Array.isArray(exam.topicPerformance)) {
      exam.topicPerformance.forEach((tp) => {
        const key = `${exam.subject || 'General'}:${tp.topic.toLowerCase().trim()}`;
        const existing = topicMap.get(key) || {
          subject: exam.subject || 'General',
          topic: tp.topic.trim(),
          total: 0,
          correct: 0,
        };
        existing.total += tp.total;
        existing.correct += tp.correct;
        topicMap.set(key, existing);
      });
    }
  });

  // Extract from quiz attempts
  quizAttempts.forEach((quiz) => {
    const key = `${quiz.subject || 'General'}:${quiz.topic.toLowerCase().trim()}`;
    const existing = topicMap.get(key) || {
      subject: quiz.subject || 'General',
      topic: quiz.topic.trim(),
      total: 0,
      correct: 0,
    };
    existing.total += quiz.totalQuestions || 0;
    existing.correct += quiz.score || 0;
    topicMap.set(key, existing);
  });

  const weakTopics: WeakTopicInsight[] = [];
  const strongTopics: string[] = [];

  Array.from(topicMap.values()).forEach((acc) => {
    if (acc.total >= 3) {
      const pct = Math.round((acc.correct / acc.total) * 100);
      if (pct < 65) {
        weakTopics.push({
          subject: acc.subject,
          topic: acc.topic,
          totalQuestions: acc.total,
          correctQuestions: acc.correct,
          percentage: pct,
          evidenceMessage: `Based on ${acc.total} recorded assessment questions (${acc.correct} correct, ${pct}% accuracy).`,
          suggestedAction: `Review core concepts and retake practice sets on "${acc.topic}".`,
        });
      } else if (pct >= 80) {
        strongTopics.push(`${acc.topic} (${acc.subject}) - ${pct}% accuracy`);
      }
    }
  });

  // Sort weak topics by lowest percentage first
  weakTopics.sort((a, b) => a.percentage - b.percentage);

  // 8. Recent study activity timeline (past 7 days)
  const activityMap = new Map<string, number>();
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    activityMap.set(key, 0);
  }

  const recordActivityDate = (timestamp: number) => {
    if (!timestamp) return;
    const dateStr = new Date(timestamp).toISOString().split('T')[0];
    if (activityMap.has(dateStr)) {
      activityMap.set(dateStr, (activityMap.get(dateStr) || 0) + 1);
    }
  };

  quizAttempts.forEach((q) => recordActivityDate(q.createdAt));
  flashcardDecks.forEach((f) => recordActivityDate(f.updatedAt || f.createdAt));
  notes.forEach((n) => recordActivityDate(n.createdAt));
  teachSessions.forEach((t) => recordActivityDate(t.updatedAt || t.createdAt));
  examAttempts.forEach((e) => recordActivityDate(e.createdAt));

  const recentStudyActivity = Array.from(activityMap.entries()).map(([date, count]) => ({
    date,
    count,
  }));

  // 9. Actionable study recommendations based purely on local state
  const recommendations: StudyRecommendation[] = [];

  if (weakTopics.length > 0) {
    const primaryWeak = weakTopics[0];
    recommendations.push({
      id: 'rec-weak-topic',
      type: 'quiz_retake',
      title: `Reinforce ${primaryWeak.topic}`,
      reason: `Accuracy is currently ${primaryWeak.percentage}% across ${primaryWeak.totalQuestions} questions.`,
      actionLabel: 'Practice Quiz',
      targetView: 'quiz',
    });
    recommendations.push({
      id: 'rec-teach-me',
      type: 'teach_me',
      title: `Interactive Lesson: ${primaryWeak.topic}`,
      reason: 'Use the step-by-step AI tutor to address foundational misconceptions.',
      actionLabel: 'Start Teach Me',
      targetView: 'teach-me',
    });
  }

  const unmasteredFlashcards = totalFlashcardsReviewed - totalFlashcardsMastered;
  if (unmasteredFlashcards > 0) {
    recommendations.push({
      id: 'rec-flashcards',
      type: 'flashcard_review',
      title: `Review Unmastered Flashcards`,
      reason: `You have ${unmasteredFlashcards} cards still marked as learning or review in your decks.`,
      actionLabel: 'Review Flashcards',
      targetView: 'flashcards',
    });
  }

  if (studySessions.some((s) => s.status === 'pending')) {
    recommendations.push({
      id: 'rec-planner',
      type: 'planner_session',
      title: 'Complete Pending Study Sessions',
      reason: 'You have scheduled study plan blocks awaiting completion.',
      actionLabel: 'Open Study Planner',
      targetView: 'planner',
    });
  }

  if (notes.length > 0 && recommendations.length < 4) {
    const latestNote = notes[0];
    recommendations.push({
      id: 'rec-notes',
      type: 'notes_reading',
      title: `Revisit "${latestNote.title}" Notes`,
      reason: 'Regularly reviewing generated summary notes cements long-term retention.',
      actionLabel: 'Read Notes',
      targetView: 'notes',
    });
  }

  // Calculate top-level overview metrics
  const totalQuestionsAttempted = totalMax;
  const overallAccuracyRate = averageQuizScore;
  const flashcardRetentionRate =
    totalFlashcardsReviewed > 0
      ? Math.round((totalFlashcardsMastered / totalFlashcardsReviewed) * 100)
      : 0;

  // Streak: count active days with >0 activity in the past 7 days
  const studyStreakDays = Array.from(activityMap.values()).filter((v) => v > 0).length;

  return {
    totalQuizzesTaken,
    averageQuizScore,
    totalFlashcardsReviewed,
    totalFlashcardsMastered,
    totalNotesGenerated,
    totalPlannerHours,
    completedPlannerSessions,
    totalTeachSessions,
    totalExamsAttempted,
    frequentlyStudiedSubjects,
    weakTopics,
    strongTopics,
    recentStudyActivity,
    recommendations,
    overallAccuracyRate,
    totalQuestionsAttempted,
    flashcardRetentionRate,
    flashcardsReviewed: totalFlashcardsReviewed,
    studyStreakDays,
  };
}
