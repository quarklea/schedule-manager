import type { ScheduleEvent, ViewMode } from './types';
import { getEventsByDate, addEvent, updateEvent, deleteEvent, toggleEvent, generateId } from './storage';
import { getTodayStr } from './utils';
import { renderHeader, bindHeaderEvents } from './components/header';
import { renderCalendar, renderEventList, bindCalendarEvents, bindEventListEvents } from './components/calendar';
import { renderModal, bindModalEvents } from './components/modal';
import { renderStats, bindStatsEvents } from './components/stats';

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
      <div class="flex flex-1 min-h-0 flex-col lg:flex-row">
        ${renderCalendar(state.year, state.month, state.selectedDate)}
        <div class="lg:flex-[3] min-h-0 border-t lg:border-t-0 lg:border-l border-morandi-border">
          ${renderEventList(state.selectedDate)}
        </div>
      </div>
    </div>
    ${state.showModal ? renderModal(state.editingEvent, state.selectedDate) : ''}
  `;

  bindHeaderEvents(goCalendar, goStats);
  bindCalendarEvents(prevMonth, nextMonth, selectDate);
  bindEventListEvents(openAddModal, handleToggle, handleEdit, handleDelete);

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
  // Update year/month if clicking on a day from adjacent month
  const [y, m] = date.split('-').map(Number);
  if (y !== state.year || m - 1 !== state.month) {
    state.year = y;
    state.month = m - 1;
  }
  render();
}

// --- Event CRUD ---
function openAddModal(): void {
  state.editingEvent = null;
  state.showModal = true;
  render();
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

// --- Init ---
export function initApp(): void {
  render();
}
