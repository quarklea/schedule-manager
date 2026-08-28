export interface ScheduleEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  time: string; // HH:MM
  description: string;
  completed: boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
}

export type ViewMode = 'calendar' | 'stats';
