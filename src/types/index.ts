export type AcademicLevel =
  | 'Primary'
  | 'Middle School'
  | 'High School'
  | 'College'
  | 'University'
  | 'Advanced';

export type Subject =
  | 'General'
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Computer Science'
  | 'Programming'
  | 'English'
  | 'Urdu'
  | 'History'
  | 'Geography'
  | 'Economics'
  | 'Business'
  | 'Accounting'
  | 'Statistics'
  | 'Other';

export type Language = 'Auto Detect' | 'English' | 'Urdu' | 'Roman Urdu';

export type ResponseStyle = 'Simple' | 'Balanced' | 'Detailed';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AcademicSettings {
  academicLevel: AcademicLevel;
  subject: Subject;
  customSubject?: string;
  language: Language;
  responseStyle: ResponseStyle;
  highThinkingEnabled: boolean;
  theme: ThemeMode;
}

// Phase 1 Chat types
export interface Chat {
  chatId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  subject?: Subject | string;
  academicLevel?: AcademicLevel;
}

export interface Message {
  messageId: string;
  chatId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
  thinkingMode?: boolean;
}

export interface SavedItem {
  savedId: string;
  title: string;
  content: string;
  createdAt: number;
  chatId: string;
  messageId: string;
  subject?: string;
  academicLevel?: string;
}

// Phase 2 Study Tool Types

// 1. Notes
export interface NoteItem {
  id: string;
  title: string;
  content: string; // Markdown formatted structured notes
  subject: string;
  academicLevel: string;
  sourceType: 'topic' | 'text';
  sections?: {
    overview?: string;
    keyConcepts?: string[];
    definitions?: Array<{ term: string; meaning: string }>;
    detailedExplanation?: string;
    examples?: string[];
    formulas?: string[];
    examPoints?: string[];
    quickRevision?: string[];
    commonMistakes?: string[];
  };
  createdAt: number;
  updatedAt: number;
}

// 2. MCQ Generator
export interface MCQQuestion {
  id: string;
  question: string;
  options: [string, string, string, string]; // exactly 4 options
  correctAnswer: number; // 0, 1, 2, 3
  explanation: string;
}

export interface MCQSet {
  id: string;
  title: string;
  subject: string;
  topic: string;
  academicLevel?: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Mixed';
  questions: MCQQuestion[];
  createdAt: number;
}

// 3. Quiz Attempts
export interface QuizQuestionReview {
  question: string;
  options: [string, string, string, string];
  studentAnswer: number | null; // null if skipped/unanswered
  correctAnswer: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  quizId?: string;
  quizTitle?: string;
  title?: string;
  subject?: string;
  topic?: string;
  academicLevel?: string;
  difficulty?: string;
  totalQuestions: number;
  score: number;
  percentage?: number;
  correctAnswers?: number;
  incorrectAnswers?: number;
  unanswered?: number;
  timeSpentSeconds?: number;
  userAnswers?: Record<number, number> | Array<number | null>;
  questions?: QuizQuestionReview[];
  createdAt: number;
}

// 4. Flashcards
export interface Flashcard {
  id: string;
  front: string;
  back: string;
  state?: 'known' | 'review' | 'unseen';
  status?: string;
}

export type FlashcardItem = Flashcard;

export interface FlashcardDeck {
  id: string;
  title: string;
  subject: string;
  topic?: string;
  academicLevel?: string;
  cards: Flashcard[];
  knownCount?: number;
  reviewCount?: number;
  createdAt: number;
  updatedAt?: number;
}

// 5. Math Solver
export interface MathStep {
  stepNumber: number;
  title: string;
  explanation: string;
  mathExpression?: string;
}

export type MathSolutionStep = MathStep;

export interface MathSolutionData {
  problem: string;
  given: string[];
  formulaOrMethod: string;
  steps: MathStep[];
  finalAnswer: string;
  verification?: string;
  keyTakeaway?: string;
}

export interface MathSolutionRecord {
  id: string;
  title?: string;
  problem: string;
  category: string;
  academicLevel?: string;
  given?: string[];
  formulaOrMethod?: string;
  steps?: MathStep[];
  finalAnswer?: string;
  verification?: string;
  keyTakeaway?: string;
  solution?: MathSolutionData;
  rawMarkdown?: string;
  createdAt: number;
}

// 6. Coding Assistant
export interface CodingAnalysisData {
  analysis: string;
  problem?: string;
  fixedCode?: string;
  codeLanguage?: string;
  explanation?: string;
  improvements?: string[];
  exampleUsage?: string;
  staticAnalysisDisclaimer?: string;
}

export interface CodingResultRecord {
  id: string;
  title?: string;
  language: string;
  task: string;
  code: string;
  errorInput?: string;
  analysis: string | CodingAnalysisData;
  explanation?: string;
  improvements?: string[];
  exampleUsage?: string;
  rawMarkdown?: string;
  createdAt: number;
}

// 7. Study Planner
export type SessionType = 'Study' | 'Revision' | 'Practice' | 'Quiz' | 'Review' | 'Break';
export type SessionStatus = 'pending' | 'completed' | 'skipped';

export interface PlannedSession {
  id: string;
  startTime: string;
  durationMinutes: number;
  subject: string;
  topic: string;
  type: string;
  tasks?: string[];
  isCompleted?: boolean;
}

export interface PlannerSubjectItem {
  id: string;
  name: string;
  topics?: string;
  priority: 'High' | 'Medium' | 'Low';
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface StudySessionItem {
  id: string;
  planId?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // e.g. "09:00"
  durationMinutes: number;
  subject: string;
  topic: string;
  type: SessionType;
  tasks: string[];
  status: SessionStatus;
  notes?: string;
}

export interface StudyDaySchedule {
  date: string;
  dayName: string;
  sessions: StudySessionItem[];
}

export interface StudyPlanRecord {
  id: string;
  title: string;
  goal: string;
  academicLevel?: string;
  startDate?: string;
  endDate?: string;
  summary?: string;
  totalStudyHours: number;
  dailyStudyHours?: number;
  schedule?: Array<{ date: string; dayName: string; sessions: PlannedSession[] }>;
  sessions?: StudySessionItem[];
  createdAt: number;
  updatedAt: number;
}

export interface StudySessionRecord extends StudySessionItem {
  planId: string;
}

// 8. Summarizer Data
export interface SummaryData {
  summary: string;
  keyPoints?: string[];
  importantTerms?: Array<{ term: string; definition: string }>;
  examPoints?: string[];
}

// Phase 3 Advanced Research, Tutoring, Documents & Analytics Types

// 1. Research & Web Research
export interface ResearchSourceItem {
  id: string;
  title: string;
  url: string;
  publisher?: string;
  publishedAt?: string;
  relevance?: string;
  snippet?: string;
  sourceType?: 'Primary' | 'Secondary' | 'Tertiary' | 'Web';
  savedAt?: number;
  query?: string;
}

export interface ResearchSessionRecord {
  id: string;
  title: string;
  query?: string;
  topic: string;
  subject: string;
  academicLevel?: string;
  keyFindings?: string[];
  answer?: string;
  analysis?: ResearchTopicAnalysis;
  sources?: ResearchSourceItem[];
  furtherReading?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface ResearchQuestionItem {
  type: 'Main' | 'Supporting' | 'Exploratory' | 'Comparative' | 'Cause/Effect' | 'Descriptive';
  question: string;
  rationale?: string;
}

export interface ResearchObjectiveItem {
  objective: string;
  alignedQuestion?: string;
}

export interface ResearchTopicAnalysis {
  topic: string;
  topicInterpretation: string;
  possibleResearchAreas: string[];
  researchQuestions: ResearchQuestionItem[];
  researchObjectives: ResearchObjectiveItem[];
  keyVariables?: {
    independent?: string[];
    dependent?: string[];
    control?: string[];
  };
  researchKeywords: string[];
  relatedConcepts: string[];
  possibleThesisDirections: string[];
  researchScope: {
    inclusions: string[];
    exclusions: string[];
    boundaries?: string;
  };
  potentialChallenges: string[];
}

export interface ResearchMethodologyData {
  topic: string;
  suggestedApproach: 'Qualitative' | 'Quantitative' | 'Mixed Methods';
  researchDesign: string;
  dataCollectionMethods: string[];
  samplingConsiderations: string;
  dataAnalysisApproaches: string[];
  ethicalConsiderations: string[];
  potentialLimitations: string[];
  supervisorNote: string;
}

export interface ResearchPaperSection {
  title?: string;
  sectionName?: string;
  purpose: string;
  recommendedWordCount?: number | string;
  percentage?: number | string;
  contentChecklist?: string[];
  commonPitfalls?: string[];
  academicPhrases?: string[];
  keyPointsToInclude?: string[];
  draftGuidance?: string;
  userDraft?: string;
}

export interface ResearchPaperData {
  topic?: string;
  title?: string;
  discipline?: string;
  paperType?: string;
  totalEstimatedWords?: number | string;
  abstract?: {
    text: string;
    wordCount: number;
    keywords?: string[];
  };
  sections: ResearchPaperSection[];
}

export type ResearchPaperStructureData = ResearchPaperData;

export interface AbstractAssistantData {
  abstract: string;
  mode: 'Generate' | 'Improve' | 'Simplify' | 'Make Academic' | 'Shorten';
  wordCount: number;
  notes?: string;
}

export interface LitSynthesisItem {
  source?: string;
  study?: string;
  year?: string;
  topic?: string;
  method?: string;
  keyFinding: string;
  limitations?: string;
  relevance: string;
}

export interface LiteratureReviewData {
  topic: string;
  thematicSynthesis?: string;
  themes?: Array<{ themeName: string; description: string; synthesis: string }>;
  synthesisMatrix?: LitSynthesisItem[];
  matrix?: Array<{
    study: string;
    year: string;
    topic: string;
    method: string;
    keyFinding: string;
    limitations: string;
    relevance: string;
  }>;
  identifiedGaps?: string[];
  debatesInField?: string[];
  methodologicalTrends?: string[];
  futureResearchDirections?: string[];
  recommendationsForFutureResearch?: string[];
}

export type CitationStyle = 'APA' | 'MLA' | 'Chicago' | 'Harvard' | 'IEEE';

export interface CitationItem {
  fullBibliography: string;
  inTextParenthetical?: string;
  inTextNarrative?: string;
  notes?: string;
  rulesApplied?: string[];
  missingFields?: string[];
}

export interface CitationData {
  id?: string;
  style: CitationStyle | string;
  sourceType?: 'Website' | 'Journal' | 'Book' | 'Report' | 'Other' | string;
  title?: string;
  authors?: string[];
  publisher?: string;
  publicationDate?: string;
  url?: string;
  doi?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  inTextCitation?: string;
  bibliographyEntry?: string;
  verificationStatus?: 'Verified metadata' | 'Partially verified' | 'User-provided information';
  missingFields?: string[];
  citations?: CitationItem[];
  createdAt?: number;
}

export type CitationResultData = CitationData;

// 2. Teach Me Mode
export interface TeachStepCheck {
  type: 'mcq' | 'short_answer' | 'true_false' | 'explain';
  question: string;
  options?: [string, string, string, string];
  correctAnswer?: string | number;
  explanation?: string;
}

export interface TeachStepItem {
  stepNumber: number;
  title: string;
  conceptExplanation: string;
  concreteExample: string;
  check: TeachStepCheck;
  studentAnswer?: string;
  isCorrect?: boolean;
  feedback?: string;
}

export interface TeachMeStepData {
  stepNumber: number;
  title: string;
  explanation: string;
  analogy: string;
  checkQuestion: {
    type: 'mcq' | 'short_answer';
    question: string;
    options?: string[];
    correctIndex?: number;
    explanation: string;
  };
}

export interface TeachMeLessonData {
  topic: string;
  overview: string;
  steps: TeachMeStepData[];
  summary: {
    keyTakeaways: string[];
    recommendedNextTopics: string[];
  };
}

export interface TeachSessionRecord {
  id: string;
  title?: string;
  topic: string;
  subject: string;
  academicLevel?: string;
  currentStepIndex?: number;
  currentStep?: number;
  totalSteps: number;
  steps?: TeachStepItem[];
  lesson?: TeachMeLessonData;
  isCompleted?: boolean;
  completed?: boolean;
  score?: number;
  summary?: {
    conceptsCovered: string[];
    questionsAnswered: number;
    correctCount: number;
    areasNeedingReview: string[];
    suggestedNextTopic: string;
    overallProgress: string;
  };
  createdAt: number;
  updatedAt: number;
}

// 3. Exam Prep Mode
export interface MockExamQuestion {
  id: string;
  questionNumber: number;
  type: 'mcq' | 'short_answer' | 'problem_solving' | 'conceptual';
  topic: string;
  question: string;
  options?: [string, string, string, string];
  correctAnswer?: number | string;
  explanation: string;
  userAnswer?: string | number;
  isCorrect?: boolean;
}

export interface ExamAttemptRecord {
  id: string;
  topic?: string;
  examName?: string;
  subject: string;
  academicLevel?: string;
  totalQuestions: number;
  score: number;
  percentage: number;
  timeSpentSeconds: number;
  topicsCovered?: string[];
  topicPerformance?: Array<{
    topic: string;
    total: number;
    correct: number;
    rating: 'Strong' | 'Moderate' | 'Needs Review';
  }>;
  questions?: MockExamQuestion[];
  completedAt?: number;
  createdAt?: number;
}

export interface ExamPrepQuestion {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  topic?: string;
  topicTag?: string;
}

export interface ExamPrepData {
  topic: string;
  mockExam: {
    title: string;
    instructions?: string;
    questions: ExamPrepQuestion[];
  };
  studyPlan?: Array<{
    day?: string;
    timeSlot?: string;
    topic?: string;
    targetHours?: number | string;
    task?: string;
    focusTopics?: string[];
    reviewTechnique?: string;
    focus?: string;
    tasks?: string[];
  }>;
  revisionSchedule?: Array<{
    day: string;
    tasks: string[];
  }>;
  tips?: string[];
}

export interface ExamPrepPlanData {
  examName: string;
  subject: string;
  examDate: string;
  dailyStudyHours: number;
  topicPriorities: Array<{ topic: string; priority: 'High' | 'Medium' | 'Low'; reason: string }>;
  studySchedule: Array<{ day: string; focusTopic: string; activities: string[] }>;
  examDayTips: string[];
}

// 4. Document Study
export interface DocumentRecord {
  id: string;
  name?: string;
  title?: string;
  fileName?: string;
  type?: string; // 'pdf' | 'txt' | 'docx' | 'md'
  fileType?: string;
  size?: number;
  charCount?: number;
  extractedText?: string;
  pageCount?: number;
  wordCount?: number;
  overview?: string;
  summary?: string;
  createdAt: number;
  updatedAt: number;
  processingStatus?: 'ready' | 'processing' | 'error';
  errorMessage?: string;
}

export interface DocumentStudyResult {
  docTitle?: string;
  estimatedReadingTime?: string;
  executiveSummary?: string;
  keyTakeaways?: string[];
  topicsCovered?: string[];
  studyNotes?: string;
  answer?: string;
  directQuotes?: string[];
}

export interface DocumentChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Array<{ pageOrSection: string; quote?: string }>;
  createdAt: number;
}

// 5. Study Analytics & Weak Topics
export interface WeakTopicInsight {
  subject: string;
  topic: string;
  totalQuestions: number;
  correctQuestions: number;
  percentage: number;
  accuracy?: number;
  evidenceMessage: string;
  evidence?: string;
  suggestedAction: string;
}

export interface StudyRecommendation {
  id: string;
  type: 'quiz_retake' | 'flashcard_review' | 'notes_reading' | 'planner_session' | 'teach_me';
  title: string;
  reason: string;
  description?: string;
  priority?: 'High' | 'Medium' | 'Low' | string;
  actionLabel: string;
  targetView: NavView;
  targetTool?: string;
}

export interface StrongTopicItem {
  topic: string;
  subject?: string;
  totalQuestions?: number;
  accuracy?: number;
}

export interface StudyAnalyticsData {
  totalQuizzesTaken: number;
  averageQuizScore: number;
  totalFlashcardsReviewed: number;
  totalFlashcardsMastered: number;
  totalNotesGenerated: number;
  totalPlannerHours: number;
  completedPlannerSessions: number;
  totalTeachSessions: number;
  totalExamsAttempted: number;
  frequentlyStudiedSubjects: Array<{ subject: string; count: number }>;
  weakTopics: WeakTopicInsight[];
  strongTopics: Array<string | StrongTopicItem>;
  recentStudyActivity: Array<{ date: string; count: number }>;
  recommendations: StudyRecommendation[];
  overallAccuracyRate?: number;
  totalQuestionsAttempted?: number;
  flashcardRetentionRate?: number;
  flashcardsReviewed?: number;
  studyStreakDays?: number;
}

// Phase 2 & 3 Unified Local Study Record for "My Study" area
export type StudyContentType =
  | 'note'
  | 'mcq'
  | 'quiz'
  | 'flashcard'
  | 'math'
  | 'coding'
  | 'plan'
  | 'saved-answer'
  | 'chat'
  | 'research'
  | 'source'
  | 'citation'
  | 'teach'
  | 'exam'
  | 'document';

export interface UnifiedStudyItem {
  id: string;
  type: StudyContentType;
  title: string;
  snippet: string;
  subject?: string;
  createdAt: number;
  updatedAt?: number;
  targetView: NavView;
  targetId?: string;
}

// Backup & Persistence types (supporting v1, v2, and v3)
export interface BackupDataV1 {
  app: 'Academic Hub AI';
  version: 1;
  exportedAt: string;
  chats: Chat[];
  messages: Message[];
  saved: SavedItem[];
  settings: Partial<AcademicSettings>;
}

export interface BackupDataV2 {
  app: 'Academic Hub AI';
  version: 2;
  exportedAt: string;
  chats: Chat[];
  messages: Message[];
  saved: SavedItem[];
  settings: Partial<AcademicSettings>;
  notes: NoteItem[];
  mcqSets: MCQSet[];
  quizAttempts: QuizAttempt[];
  flashcardDecks: FlashcardDeck[];
  mathSolutions: MathSolutionRecord[];
  codingResults: CodingResultRecord[];
  studyPlans: StudyPlanRecord[];
  studySessions: StudySessionRecord[];
}

export interface BackupDataV3 {
  app: 'Academic Hub AI';
  version: 3;
  exportedAt: string;
  chats: Chat[];
  messages: Message[];
  saved: SavedItem[];
  settings: Partial<AcademicSettings>;
  notes: NoteItem[];
  mcqSets: MCQSet[];
  quizAttempts: QuizAttempt[];
  flashcardDecks: FlashcardDeck[];
  mathSolutions: MathSolutionRecord[];
  codingResults: CodingResultRecord[];
  studyPlans: StudyPlanRecord[];
  studySessions: StudySessionRecord[];
  researchSessions: ResearchSessionRecord[];
  researchSources: ResearchSourceItem[];
  teachSessions: TeachSessionRecord[];
  examAttempts: ExamAttemptRecord[];
  documents: Array<Omit<DocumentRecord, 'extractedText'>>;
}

export type BackupData = BackupDataV1 | BackupDataV2 | BackupDataV3;

// API Request and Response Payloads
export interface ChatRequestPayload {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  academicLevel?: AcademicLevel;
  subject?: string;
  language?: Language;
  responseStyle?: ResponseStyle;
  thinkingMode?: boolean;
  requestId?: string;
}

export interface ChatResponsePayload {
  success: boolean;
  message?: string;
  error?: string;
  errorCode?: string;
  thinkingUsed?: boolean;
}

export type StudyToolType =
  | 'summarizer'
  | 'notes'
  | 'mcq'
  | 'quiz'
  | 'flashcards'
  | 'math'
  | 'coding'
  | 'planner'
  | 'research_assistant'
  | 'research_methodology'
  | 'research_paper'
  | 'literature_review'
  | 'web_research'
  | 'citation_assistant'
  | 'teach_me'
  | 'exam_prep'
  | 'document_study';

export interface ToolRequestPayload {
  tool: StudyToolType;
  input: Record<string, unknown>;
  academicLevel?: AcademicLevel;
  subject?: string;
  language?: Language;
  responseStyle?: ResponseStyle;
  thinkingMode?: boolean;
  requestId?: string;
}

export interface ToolResponsePayload<T = unknown> {
  success: boolean;
  data?: T;
  rawMarkdown?: string;
  error?: string;
  errorCode?: string;
  thinkingUsed?: boolean;
}

// Application Views
export type NavView =
  | 'home'
  | 'dashboard'
  | 'tutor'
  | 'tools'
  | 'summarizer'
  | 'notes'
  | 'mcq'
  | 'quiz'
  | 'flashcards'
  | 'math'
  | 'coding'
  | 'planner'
  | 'research'
  | 'research-hub'
  | 'research-assistant'
  | 'web-research'
  | 'research-paper'
  | 'paper'
  | 'methodology'
  | 'literature-review'
  | 'citations'
  | 'citation'
  | 'teach-me'
  | 'exam-prep'
  | 'documents'
  | 'document-study'
  | 'analytics'
  | 'my-study'
  | 'history'
  | 'saved'
  | 'settings';
