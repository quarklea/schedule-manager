import type { ScheduleEvent, TodoItem } from './types';

const STORAGE_KEY = 'schedule-events';
const TODO_KEY = 'todo-items';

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

export function getEventCountByDate(year: number, month: number): Map<string, number> {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const counts = new Map<string, number>();
  for (const e of getEvents()) {
    if (e.date.startsWith(prefix)) {
      counts.set(e.date, (counts.get(e.date) ?? 0) + 1);
    }
  }
  return counts;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// --- Todo ---

export function getTodos(): TodoItem[] {
  try {
    const data = localStorage.getItem(TODO_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveTodos(todos: TodoItem[]): void {
  localStorage.setItem(TODO_KEY, JSON.stringify(todos));
}

export function moveEvent(eventId: string, newDate: string): void {
  const events = getEvents();
  const event = events.find((e: ScheduleEvent) => e.id === eventId);
  if (event) {
    event.date = newDate;
    saveEvents(events);
  }
}

export function addTodo(title: string): void {
  const todos = getTodos();
  todos.push({ id: generateId(), title, completed: false });
  saveTodos(todos);
}

export function toggleTodo(id: string): void {
  const todos = getTodos();
  const idx = todos.findIndex((t) => t.id === id);
  if (idx !== -1) {
    todos[idx].completed = !todos[idx].completed;
    saveTodos(todos);
  }
}

export function deleteTodo(id: string): void {
  const todos = getTodos().filter((t) => t.id !== id);
  saveTodos(todos);
}
