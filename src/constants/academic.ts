import { AcademicLevel, Subject, Language, ResponseStyle, AcademicSettings } from '../types';

export const ACADEMIC_LEVELS: AcademicLevel[] = [
  'Primary',
  'Middle School',
  'High School',
  'College',
  'University',
  'Advanced',
];

export const SUBJECTS: Subject[] = [
  'General',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'Programming',
  'English',
  'Urdu',
  'History',
  'Geography',
  'Economics',
  'Business',
  'Accounting',
  'Statistics',
  'Other',
];

export const LANGUAGES: Language[] = [
  'Auto Detect',
  'English',
  'Urdu',
  'Roman Urdu',
];

export const RESPONSE_STYLES: ResponseStyle[] = [
  'Simple',
  'Balanced',
  'Detailed',
];

export const DEFAULT_SETTINGS: AcademicSettings = {
  academicLevel: 'College',
  subject: 'General',
  customSubject: '',
  language: 'Auto Detect',
  responseStyle: 'Balanced',
  highThinkingEnabled: false,
  theme: 'system',
};

export const QUICK_ACTIONS = [
  {
    id: 'explain',
    title: 'Explain Topic',
    icon: 'BookOpen',
    placeholder: 'Explain the core principles of ',
    description: 'Understand tricky concepts clearly with step-by-step breakdowns',
  },
  {
    id: 'solve',
    title: 'Solve Problem',
    icon: 'Calculator',
    placeholder: 'Solve this problem step by step: ',
    description: 'Get verified working formulas, calculations, and explanations',
  },
  {
    id: 'summarize',
    title: 'Summarize',
    icon: 'FileText',
    placeholder: 'Summarize the following study material and highlight key takeaways: ',
    description: 'Distill lengthy chapters, papers, and lecture notes into concise points',
  },
  {
    id: 'notes',
    title: 'Make Notes',
    icon: 'Sparkles',
    placeholder: 'Create comprehensive revision notes with key definitions for: ',
    description: 'Generate structured revision sheets with terminology and exam cues',
  },
];
