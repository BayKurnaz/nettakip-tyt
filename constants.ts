import { SubjectScore, ExamResult, ThemeColor } from './types';

export const INITIAL_SUBJECT_SCORE: SubjectScore = {
  correct: 0,
  incorrect: 0,
  empty: 0,
  net: 0,
};

export const COLOR_THEMES: Record<ThemeColor, { primary: string; hover: string }> = {
  blue: { primary: '#3b82f6', hover: '#2563eb' },
  emerald: { primary: '#10b981', hover: '#059669' },
  violet: { primary: '#8b5cf6', hover: '#7c3aed' },
  orange: { primary: '#f97316', hover: '#ea580c' },
  rose: { primary: '#f43f5e', hover: '#e11d48' },
};

export const EMPTY_EXAM: ExamResult = {
  id: '',
  date: new Date().toISOString().split('T')[0],
  name: '',
  scores: {
    turkish: { ...INITIAL_SUBJECT_SCORE },
    math: { ...INITIAL_SUBJECT_SCORE },
    social: {
      ...INITIAL_SUBJECT_SCORE,
      subSubjects: {
        History: { ...INITIAL_SUBJECT_SCORE },
        Geography: { ...INITIAL_SUBJECT_SCORE },
        Philosophy: { ...INITIAL_SUBJECT_SCORE },
        Religion: { ...INITIAL_SUBJECT_SCORE },
      },
    },
    science: {
      ...INITIAL_SUBJECT_SCORE,
      subSubjects: {
        Physics: { ...INITIAL_SUBJECT_SCORE },
        Chemistry: { ...INITIAL_SUBJECT_SCORE },
        Biology: { ...INITIAL_SUBJECT_SCORE },
      },
    },
  },
  totalCorrect: 0,
  totalIncorrect: 0,
  totalEmpty: 0,
  totalNet: 0,
};
