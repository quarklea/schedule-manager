import type { ScheduleEvent, TodoItem } from './types';

const EVENTS_KEY = 'schedule_events';
const TODOS_KEY = 'schedule_todos';

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// ============ Events ============

export function getEvents(): ScheduleEvent[] {
  const data = localStorage.getItem(EVENTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveEvents(events: ScheduleEvent[]): void {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
}

export function addEvent(event: ScheduleEvent): void {
  const events = getEvents();
  events.push(event);
  saveEvents(events);
}

export function updateEvent(event: ScheduleEvent): void {
  const events = getEvents();
  const index = events.findIndex(e => e.id === event.id);
  if (index !== -1) {
    events[index] = event;
    saveEvents(events);
  }
}

export function deleteEvent(id: string): void {
  const events = getEvents().filter(e => e.id !== id);
  saveEvents(events);
}

export function getEventsByDate(dateStr: string): ScheduleEvent[] {
  return getEvents().filter(e => e.date === dateStr);
}

export function getEventCountByDate(): Map<string, number> {
  const events = getEvents();
  const countMap = new Map<string, number>();
  events.forEach(e => {
    countMap.set(e.date, (countMap.get(e.date) || 0) + 1);
  });
  return countMap;
}

export function toggleEvent(id: string): void {
  const events = getEvents();
  const event = events.find(e => e.id === id);
  if (event) {
    event.completed = !event.completed;
    saveEvents(events);
  }
}

export function moveEvent(id: string, newDate: string): void {
  const events = getEvents();
  const event = events.find(e => e.id === id);
  if (event) {
    event.date = newDate;
    saveEvents(events);
  }
}

// ============ Todos ============

export function getTodos(): TodoItem[] {
  const data = localStorage.getItem(TODOS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveTodos(todos: TodoItem[]): void {
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
}

export function addTodo(title: string): void {
  const todos = getTodos();
  todos.push({
    id: generateId(),
    title,
    completed: false
  });
  saveTodos(todos);
}

export function updateTodo(todo: TodoItem): void {
  const todos = getTodos();
  const index = todos.findIndex(t => t.id === todo.id);
  if (index !== -1) {
    todos[index] = todo;
    saveTodos(todos);
  }
}

export function deleteTodo(id: string): void {
  const todos = getTodos().filter(t => t.id !== id);
  saveTodos(todos);
}

export function toggleTodo(id: string): void {
  const todos = getTodos();
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos(todos);
  }
}

export function convertTodoToEvent(todoId: string, date: string): void {
  const todos = getTodos();
  const todo = todos.find(t => t.id === todoId);
  if (todo) {
    // Add as event
    addEvent({
      id: generateId(),
      date,
      title: todo.title,
      time: '',
      description: '',
      completed: false
    });
    // Remove todo
    deleteTodo(todoId);
  }
}

export function convertEventToTodo(eventId: string): void {
  const events = getEvents();
  const event = events.find(e => e.id === eventId);
  if (event) {
    // Add as todo
    addTodo(event.title);
    // Remove event
    deleteEvent(eventId);
  }
}
