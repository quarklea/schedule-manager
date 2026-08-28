import type { ScheduleEvent, ViewMode } from './types';
import { getEventsByDate, addEvent, updateEvent, deleteEvent, toggleEvent, generateId, addTodo, toggleTodo, deleteTodo, getTodos, moveEvent } from './storage';
import { getTodayStr } from './utils';
import { renderHeader, bindHeaderEvents } from './components/header';
import { renderCalendar, renderEventList, bindCalendarEvents, bindEventListEvents, updateCalendarDots } from './components/calendar';
import { renderModal, bindModalEvents } from './components/modal';
import { renderStats, bindStatsEvents } from './components/stats';
import { renderTodoPanel, bindTodoEvents, bindTodoDropZone } from './components/todo';
import { initTheme, setTheme, getTheme, type ThemeId } from './theme';

interface AppState {
  currentView: ViewMode;
  year: number;
  month: number;
  selectedDate: string;
  editingEvent: ScheduleEvent | null;
  showModal: boolean;
}

const state: AppState = {
  currentView: 'calendar',
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  selectedDate: getTodayStr(),
  editingEvent: null,
  showModal: false,
};

function render(): void {
  const app = document.getElementById('app');
  if (!app) return;

  const currentTheme = getTheme();

  if (state.currentView === 'stats') {
    app.innerHTML = `
      <div class="flex flex-col h-screen bg-morandi-bg text-morandi-text">
        ${renderHeader(state.currentView, goCalendar, goStats, currentTheme)}
        ${renderStats()}
      </div>
    `;
    bindHeaderEvents(goCalendar, goStats, handleThemeChange);
    bindStatsEvents(goCalendar);
    return;
  }

  app.innerHTML = `
    <div class="flex flex-col h-screen bg-morandi-bg text-morandi-text">
      ${renderHeader(state.currentView, goCalendar, goStats, currentTheme)}
      <div class="flex flex-1 min-h-0">
        <div class="w-1/2 flex flex-col min-h-0 border-r border-morandi-border">
          <div class="h-1/2 min-h-0 border-b border-morandi-border">
            ${renderCalendar(state.year, state.month, state.selectedDate)}
          </div>
          <div id="event-list-panel" class="h-1/2 min-h-0">
            ${renderEventList(state.selectedDate, getEventsByDate(state.selectedDate), handleToggle, handleEdit, handleDelete, handleDragStartEvent, handleAddEvent, handleDropEvent, (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId), (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId))}
          </div>
        </div>
        <div class="w-1/2 min-h-0">
          ${renderTodoPanel()}
        </div>
      </div>
    </div>
    ${state.showModal ? renderModal(state.editingEvent, state.selectedDate) : ''}
  `;

  bindHeaderEvents(goCalendar, goStats, handleThemeChange);
  bindCalendarEvents(state.selectedDate, selectDate, handleDropTodo, handleDragStartEvent, handleDropEvent, handleAddEvent);
  bindEventListEvents(handleToggle, handleEdit, handleDelete, handleDragStartEvent, handleAddEvent, handleDropEvent, (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId), (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId));
  bindTodoEvents(handleAddTodo, handleToggleTodo, handleDeleteTodo);
  bindTodoDropZone(handleDropEventToTodo);

  if (state.showModal) {
    bindModalEvents(handleSubmit, closeModal);
  }
}

// --- Navigation ---
function goCalendar(): void {
  state.currentView = 'calendar';
  render();
}

function goStats(): void {
  state.currentView = 'stats';
  render();
}

// --- Theme ---
function handleThemeChange(theme: ThemeId): void {
  setTheme(theme);
  // Update header only (keep calendar scroll position)
  const header = document.querySelector('header');
  if (header) {
    header.outerHTML = renderHeader(state.currentView, goCalendar, goStats, theme);
    bindHeaderEvents(goCalendar, goStats, handleThemeChange);
  }
}

// --- Calendar ---
function prevMonth(): void {
  state.month--;
  if (state.month < 0) {
    state.month = 11;
    state.year--;
  }
  render();
}

function nextMonth(): void {
  state.month++;
  if (state.month > 11) {
    state.month = 0;
    state.year++;
  }
  render();
}

function selectDate(date: string): void {
  state.selectedDate = date;
  // Only update selected styling, don't re-render entire DOM
  const cells = document.querySelectorAll('.cal-day-cell');
  cells.forEach(cell => {
    const cellDate = cell.getAttribute('data-date');
    if (cellDate === date) {
      cell.classList.add('selected');
      // Trigger flash animation
      cell.classList.remove('flash');
      void (cell as HTMLElement).offsetWidth; // force reflow
      cell.classList.add('flash');
    } else {
      cell.classList.remove('selected', 'flash');
    }
  });
  // Re-render only the event list panel
  const eventListEl = document.getElementById('event-list-panel');
  if (eventListEl) {
    eventListEl.innerHTML = renderEventList(state.selectedDate, getEventsByDate(state.selectedDate), handleToggle, handleEdit, handleDelete, handleDragStartEvent, handleAddEvent, handleDropEvent, (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId), (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId));
    bindEventListEvents(handleToggle, handleEdit, handleDelete, handleDragStartEvent, handleAddEvent, handleDropEvent, (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId), (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId));
  }
}

// --- Event CRUD ---
function handleAddEvent(title: string): void {
  addEvent({
    id: generateId(),
    date: state.selectedDate,
    title,
    time: '',
    description: '',
    completed: false,
  });
  // Partial update: only refresh event list and dots
  const eventListEl = document.getElementById('event-list-panel');
  if (eventListEl) {
    eventListEl.innerHTML = renderEventList(state.selectedDate, getEventsByDate(state.selectedDate), handleToggle, handleEdit, handleDelete, handleDragStartEvent, handleAddEvent, handleDropEvent, (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId), (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId));
    bindEventListEvents(handleToggle, handleEdit, handleDelete, handleDragStartEvent, handleAddEvent, handleDropEvent, (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId), (_e: DragEvent, todoId: string) => handleDropTodo(_e, state.selectedDate, todoId));
  }
  updateCalendarDots();
}

function handleToggle(id: string): void {
  toggleEvent(id);
  render();
}

function handleEdit(id: string): void {
  const events = getEventsByDate(state.selectedDate);
  const event = events.find((e) => e.id === id);
  if (event) {
    state.editingEvent = event;
    state.showModal = true;
    render();
  }
}

function handleDelete(id: string): void {
  if (!confirm('确定要删除这条日程吗？')) return;
  deleteEvent(id);
  render();
}

function handleSubmit(data: { title: string; time: string; description: string; completed: boolean }): void {
  if (state.editingEvent) {
    updateEvent({
      ...state.editingEvent,
      title: data.title,
      time: data.time,
      description: data.description,
      completed: data.completed,
    });
  } else {
    const newEvent: ScheduleEvent = {
      id: generateId(),
      date: state.selectedDate,
      title: data.title,
      time: data.time,
      description: data.description,
      completed: false,
    };
    addEvent(newEvent);
  }
  state.showModal = false;
  state.editingEvent = null;
  render();
}

function closeModal(): void {
  state.showModal = false;
  state.editingEvent = null;
  render();
}

// --- Todo ---
function refreshTodoPanel(): void {
  const todoPanel = document.getElementById('todo-drop-zone');
  if (!todoPanel) return;
  todoPanel.outerHTML = renderTodoPanel();
  bindTodoEvents(handleAddTodo, handleToggleTodo, handleDeleteTodo);
  bindTodoDropZone(handleDropEventToTodo);
}

function handleAddTodo(title: string): void {
  addTodo(title);
  refreshTodoPanel();
}

function handleToggleTodo(id: string): void {
  toggleTodo(id);
  refreshTodoPanel();
}

function handleDeleteTodo(id: string): void {
  if (!confirm('确定要删除这条待办吗？')) return;
  deleteTodo(id);
  refreshTodoPanel();
}

function handleDropEvent(date: string, eventId: string): void {
  moveEvent(eventId, date);
  state.selectedDate = date;
  // Full re-render to ensure everything is in sync
  render();
}

function handleEventToTodo(_eventId: string): void {
  // Drag start feedback only; actual conversion happens on drop
}

function handleDropEventToTodo(eventId: string): void {
  const events = getEventsByDate(state.selectedDate);
  const event = events.find((e) => e.id === eventId);
  if (event) {
    addTodo(event.title);
    deleteEvent(eventId);
    // Full re-render to ensure everything is in sync
    render();
  }
}

function handleDragStartEvent(e: DragEvent, id: string): void {
  e.dataTransfer?.setData('application/event', id);
  e.dataTransfer!.effectAllowed = 'move';
  (e.target as HTMLElement).classList.add('opacity-40');
}

function handleDropTodo(_e: DragEvent, date: string, todoId: string): void {
  const todos = getTodos();
  const todo = todos.find((t) => t.id === todoId);
  if (!todo) return;
  // Create schedule event from todo
  addEvent({
    id: generateId(),
    date,
    title: todo.title,
    time: '00:00',
    description: '',
    completed: false,
  });
  // Remove the todo
  deleteTodo(todoId);
  state.selectedDate = date;
  // Full re-render to ensure everything is in sync
  render();
}

// --- Init ---
export function initApp(): void {
  initTheme();
  render();
}
