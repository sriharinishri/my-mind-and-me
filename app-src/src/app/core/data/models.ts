/**
 * Saved document shapes. Every item is one document in the store, keyed by a prefix:
 *   d-YYYY-MM-DD  day page          m-YYYY-MM  month page        y-YYYY  year page
 *   t-…  task      x-…  money entry   p-…  period               e-…  event
 *   b-…  vision pin  w-…  workout     n-…  note                 g-…  manifest goal
 *   ms-YYYY-MM-DD  weekly body sizes (Monday of the week)
 *   r-<table>-…  table row (documents, wishlist, books, savings, health, care, custom menus)
 *   fit  fitness settings              settings  app settings
 */

export type Kind = 'daily' | 'weekly' | 'long';

export interface Task {
  id?: string; t: string; kind: Kind; type?: string; prio?: string; time?: string; notes?: string;
  date?: string; week?: string; by?: string; repeat?: boolean; doneDates?: Record<string, boolean>;
  done: boolean; doneOn?: string; moved?: string[]; created: number;
}

export interface MoneyEntry { id?: string; kind?: 'spend' | 'income' | 'save'; label: string; amt: number; cat?: string; need?: string; date: string; created: number }
export interface Period { id?: string; start: string; end?: string; created?: number }
export interface AppEvent { id?: string; title: string; date: string; time?: string; cat?: string; notes?: string; yearly?: boolean; remind?: string; created?: number }
export interface Workout { id?: string; date: string; type: string; min?: number | ''; kcal?: number | ''; notes?: string; created: number }
export interface Pin { id?: string; type: 'photo' | 'quote' | 'color' | 'goal'; title?: string; text?: string; color?: string; area?: string; by?: string; done?: boolean; imgData?: string; created: number }

export interface Settings {
  name?: string;
  routine: { id: string; t: string }[];
  custom: { id: string; label: string; type: string }[];
  cols: Record<string, { id: string; label: string }[]>;
  affirm: string[];
  care: { id: string; t: string; when: string }[];
  menus: { id: string; label: string }[];
  taskTypes: string[];
  moods?: { key: string; label: string; color: string; score: number }[];  // moods you added
  hiddenMoods?: string[];                                                  // built-in moods you removed
  nav?: string[];
  msDay?: number | string;
  msSnooze?: string;
  dismissed?: Record<string, boolean>;
  migTasks?: boolean;
  migNav?: boolean;
}

export interface FitSettings {
  rules: { id: string; t: string }[];
  plan: Record<string, Record<string, string>>;
  start?: number; goal?: number; height?: number; by?: string; kcal?: number; steps?: number; advice?: string;
}
