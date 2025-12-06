import { ExamResult, TodoItem } from '../types';

const STORAGE_KEY = 'nettanip_pro_exams_v1';
const TODO_KEY = 'nettanip_pro_todos_v1';
const GOAL_KEY = 'nettanip_pro_goal_v1';
const EXAM_DATE_KEY = 'nettanip_pro_exam_date_v1';

// --- Exams ---
export const getExams = (): ExamResult[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveExam = (exam: ExamResult): void => {
  const exams = getExams();
  const index = exams.findIndex((e) => e.id === exam.id);
  if (index >= 0) {
    exams[index] = exam;
  } else {
    exams.unshift(exam);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
};

export const saveExamsList = (exams: ExamResult[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
};

export const deleteExam = (id: string): void => {
  const exams = getExams().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
};

export const clearExams = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

// --- Todos ---
export const getTodos = (): TodoItem[] => {
  const data = localStorage.getItem(TODO_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveTodos = (todos: TodoItem[]): void => {
  localStorage.setItem(TODO_KEY, JSON.stringify(todos));
};

// --- Goal & Settings ---
export const getUserGoal = (): number => {
  const data = localStorage.getItem(GOAL_KEY);
  // Default to 0 (unset) so user can enter it
  return data ? parseInt(data) : 0; 
};

export const saveUserGoal = (goal: number): void => {
  localStorage.setItem(GOAL_KEY, goal.toString());
};

export const getExamDate = (): string => {
  const data = localStorage.getItem(EXAM_DATE_KEY);
  // Default to estimated TYT 2026 date (June 20, 2026)
  if (!data) {
    return '2026-06-20';
  }
  return data;
};

export const saveExamDate = (date: string): void => {
  localStorage.setItem(EXAM_DATE_KEY, date);
};