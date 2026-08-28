import type { ScheduleEvent, ViewMode } from './types';
import { getEventsByDate, addEvent, updateEvent, deleteEvent, toggleEvent, generateId, addTodo, toggleTodo, deleteTodo, getTodos, moveEvent, convertTodoToEvent, convertEventToTodo } from './storage';
import { getTodayStr, formatDateStr } from './utils';
import { renderHeader, bindHeaderEvents } from './components/header';
import { renderCalendar, renderEventList, bindCalendarEvents, bindEventListEvents, updateCalendarDots } from './components/calendar';
import { renderModal, bindModalEvents } from './components/modal';
import { renderStats, bindStatsEvents } from './components/stats';
import { renderTodoPanel, bindTodoEvents, bindTodoDropZone } from './components/todo';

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

  if (state.currentView === 'stats') {
    app.innerHTML = `
      <div class="flex flex-col h-screen bg-morandi-bg text-morandi-text">
        ${renderHeader(state.currentView, goCalendar, goStats)}
        ${renderStats()}
      </div>
    `;
    bindHeaderEvents(goCalendar, goStats);
    bindStatsEvents(goCalendar);
    return;
  }

  app.innerHTML = `
    <div class="flex flex-col h-screen bg-morandi-bg text-morandi-text">
      ${renderHeader(state.currentView, goCalendar, goStats)}
      <div class="flex flex-1 min-h-0">
        <div class="w-1/2 flex flex-col min-h-0 border-r border-morandi-border">
          <div class="h-1/2 min-h-0 border-b border-morandi-border">
            ${renderCalendar(state.year, state.month, state.selectedDate)}
          </div>
          <div class="h-1/2 min-h-0 overflow-y-auto custom-scrollbar">
            ${renderEventList(state.selectedDate)}
          </div>
        </div>
        <div class="w-1/2 flex flex-col min-h-0">
          ${renderTodoPanel()}
        </div>
      </div>
      ${state.showModal ? renderModal(state.editingEvent) : ''}
    </div>
  `;

  bindHeaderEvents(goCalendar, goStats);
  bindCalendarEvents(state.year, state.month, state.selectedDate, selectDate, handleDropEvent);
  bindEventListEvents(state.selectedDate, handleToggleComplete, handleDeleteEvent, handleEditEvent, handleDropEventToTodo);
  bindTodoEvents(handleAddTodo, handleToggleTodo, handleDeleteTodo);
  bindTodoDropZone(handleDropTodo);

  if (state.showModal) {
    bindModalEvents(handleModalSave, handleModalCancel);
  }
}

function goCalendar(): void {
  state.currentView = 'calendar';
  render();
}

function goStats(): void {
  state.currentView = 'stats';
  render();
}

function selectDate(year: number, month: number, day: number): void {
  state.year = year;
  state.month = month;
  state.selectedDate = formatDateStr(year, month, day);
  render();
}

function handleAddTodo(title: string): void {
  addTodo(title);
  render();
}

function handleToggleTodo(id: string): void {
  toggleTodo(id);
  render();
}

function handleDeleteTodo(id: string): void {
  deleteTodo(id);
  render();
}

function handleDragStartTodo(e: DragEvent, id: string): void {
  if (e.dataTransfer) {
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  }
}

function handleDropTodo(date: string): void {
  // This is handled by handleDropEvent which converts event to todo
}

function handleDropEvent(date: string, eventId: string): void {
  moveEvent(eventId, date);
  updateCalendarDots();
  render();
}

function handleDropEventToTodo(eventId: string): void {
  convertEventToTodo(eventId);
  updateCalendarDots();
  render();
}

function handleToggleComplete(id: string): void {
  toggleEvent(id);
  updateCalendarDots();
  render();
}

function handleDeleteEvent(id: string): void {
  deleteEvent(id);
  updateCalendarDots();
  render();
}

function handleEditEvent(event: ScheduleEvent): void {
  state.editingEvent = event;
  state.showModal = true;
  render();
}

function handleModalSave(data: { title: string; time: string; description: string; completed: boolean }): void {
  if (state.editingEvent) {
    updateEvent({ ...state.editingEvent, title: data.title, time: data.time, description: data.description, completed: data.completed });
  } else {
    addEvent({
      id: generateId(),
      date: state.selectedDate,
      title: data.title,
      time: data.time,
      description: data.description,
      completed: data.completed
    });
  }
  state.showModal = false;
  state.editingEvent = null;
  updateCalendarDots();
  render();
}

function handleModalCancel(): void {
  state.showModal = false;
  state.editingEvent = null;
  render();
}

// Initialize
export function initApp(): void {
  render();
}
