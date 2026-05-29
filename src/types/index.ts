export type TimeCategory = '5' | '15' | '30';

export interface Preset {
  id: string;
  timeCategory: TimeCategory;
  title: string;
  lastMemo: {
    completedWhat: string;
    nextStep: string;
    bottlenecks: string;
    updatedAt: string;
  } | null;
}

export interface InboxItem {
  id: string;
  text: string;
  createdAt: string;
}

export interface HistoryItem {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'focus' | 'margin';
  presetTitle?: string | null;
  timeSpent?: number | null; // in minutes
  quote?: string | null; // MarginDayの時の名言
}

export type TimerPhase = 'focus' | 'memo';
