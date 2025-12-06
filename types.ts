export interface SubjectScore {
  correct: number;
  incorrect: number;
  empty: number;
  net: number;
}

export interface DetailedSubjectScore extends SubjectScore {
  subSubjects?: Record<string, SubjectScore>;
}

export interface ExamResult {
  id: string;
  date: string;
  name: string;
  scores: {
    turkish: SubjectScore;
    math: SubjectScore;
    social: DetailedSubjectScore; // History, Geography, Philosophy, Religion
    science: DetailedSubjectScore; // Physics, Chemistry, Biology
  };
  totalCorrect: number;
  totalIncorrect: number;
  totalEmpty: number;
  totalNet: number;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  category: 'math' | 'science' | 'turkish' | 'social' | 'general';
}

export type ThemeColor = 'blue' | 'emerald' | 'violet' | 'orange' | 'rose';

export interface ThemeContextType {
  isDark: boolean;
  toggleDark: () => void;
  colorTheme: ThemeColor;
  setColorTheme: (color: ThemeColor) => void;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}