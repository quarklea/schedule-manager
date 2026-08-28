import type { ScheduleEvent } from './types';

const STORAGE_KEY = 'schedule-events';

export function getEvents(): ScheduleEvent[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveEvents(events: ScheduleEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

export function getEventsByDate(dateStr: string): ScheduleEvent[] {
  return getEvents().filter((e) => e.date === dateStr);
}

export function addEvent(event: ScheduleEvent): void {
  const events = getEvents();
  events.push(event);
  saveEvents(events);
}

export function updateEvent(event: ScheduleEvent): void {
  const events = getEvents();
  const idx = events.findIndex((e) => e.id === event.id);
  if (idx !== -1) {
    events[idx] = event;
    saveEvents(events);
  }
}

export function deleteEvent(id: string): void {
  const events = getEvents().filter((e) => e.id !== id);
  saveEvents(events);
}

export function toggleEvent(id: string): void {
  const events = getEvents();
  const idx = events.findIndex((e) => e.id === id);
  if (idx !== -1) {
    events[idx].completed = !events[idx].completed;
    saveEvents(events);
  }
}

export function getDatesWithEvents(year: number, month: number): Set<string> {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const dates = new Set<string>();
  for (const e of getEvents()) {
    if (e.date.startsWith(prefix)) {
      dates.add(e.date);
    }
  }
  return dates;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
