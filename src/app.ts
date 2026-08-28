import type { ScheduleEvent, ViewMode } from './types';
import { getEventsByDate, addEvent, updateEvent, deleteEvent, toggleEvent, generateId, addTodo, toggleTodo, deleteTodo, getTodos, moveEvent } from './storage';
import { getTodayStr } from './utils';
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
          <div id="event-list-panel" class="h-1/2 min-h-0">
            ${renderEventList(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo)}
          </div>
        </div>
        <div class="w-1/2 min-h-0">
          ${renderTodoPanel()}
        </div>
      </div>
    </div>
    ${state.showModal ? renderModal(state.editingEvent, state.selectedDate) : ''}
  `;

  bindHeaderEvents(goCalendar, goStats);
  bindCalendarEvents(state.year, state.month, state.selectedDate, selectDate, handleDropTodo, handleDragStartEvent, handleDropEvent, handleAddEvent);
  bindEventListEvents(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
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
    } else {
      cell.classList.remove('selected');
    }
  });
  // Re-render only the event list panel
  const eventListEl = document.getElementById('event-list-panel');
  if (eventListEl) {
    eventListEl.innerHTML = renderEventList(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
    bindEventListEvents(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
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

// --- Todo ---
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

function handleDropEvent(date: string, eventId: string): void {
  moveEvent(eventId, date);
  state.selectedDate = date;
  // Partial update: only refresh event lists, don't rebuild calendar
  const calendarContainer = document.getElementById('calendar-container');
  if (calendarContainer) {
    const scrollTop = calendarContainer.scrollTop;
    // Update selected cell styling
    document.querySelectorAll('.cal-cell').forEach((cell) => {
      const el = cell as HTMLElement;
      if (el.dataset.date === date) {
        cell.classList.add('selected');
      } else {
        cell.classList.remove('selected');
      }
    });
    // Update calendar dots
    updateCalendarDots();
    // Re-render event list panel only
    const eventListPanel = document.getElementById('event-list-panel');
    if (eventListPanel) {
      eventListPanel.innerHTML = renderEventList(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
      bindEventListEvents(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
    }
    calendarContainer.scrollTop = scrollTop;
  } else {
    render();
  }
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
    // Partial update: only refresh event list and todo panel
    const calendarContainer = document.getElementById('calendar-container');
    if (calendarContainer) {
      const scrollTop = calendarContainer.scrollTop;
      // Update calendar dots
      updateCalendarDots();
      const eventListPanel = document.getElementById('event-list-panel');
      if (eventListPanel) {
        eventListPanel.innerHTML = renderEventList(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
        bindEventListEvents(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
      }
      const todoPanel = document.getElementById('todo-panel');
      if (todoPanel) {
        todoPanel.innerHTML = renderTodoPanel();
        bindTodoEvents(handleAddTodo, handleToggleTodo, handleDeleteTodo);
        bindTodoDropZone(handleDropEventToTodo);
      }
      calendarContainer.scrollTop = scrollTop;
    } else {
      render();
    }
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
  // Partial update: only refresh event list and todo panel
  const calendarContainer = document.getElementById('calendar-container');
  if (calendarContainer) {
    const scrollTop = calendarContainer.scrollTop;
    // Update selected cell styling
    document.querySelectorAll('.cal-cell').forEach((cell) => {
      const el = cell as HTMLElement;
      if (el.dataset.date === date) {
        cell.classList.add('selected');
      } else {
        cell.classList.remove('selected');
      }
    });
    // Update calendar dots
    updateCalendarDots();
    const eventListPanel = document.getElementById('event-list-panel');
    if (eventListPanel) {
      eventListPanel.innerHTML = renderEventList(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
      bindEventListEvents(state.year, state.month, state.selectedDate, selectDate, handleToggle, handleDelete, handleEdit, handleAddEvent, handleDragStartEvent, handleDropEventToTodo);
    }
    const todoPanel = document.getElementById('todo-panel');
    if (todoPanel) {
      todoPanel.innerHTML = renderTodoPanel();
      bindTodoEvents(handleAddTodo, handleToggleTodo, handleDeleteTodo);
      bindTodoDropZone(handleDropEventToTodo);
    }
    calendarContainer.scrollTop = scrollTop;
  } else {
    render();
  }
}

// --- Init ---
export function initApp(): void {
  render();
}
