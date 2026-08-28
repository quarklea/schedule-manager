import { getWeekdayLabels, getMonthName, formatDateStr, getDaysInMonth, getFirstDayOfWeek } from '../utils';
import { getEventCountByDate, getEventsByDate, getEvents } from '../storage';
import type { ScheduleEvent } from '../types';

const MONTHS_TO_SHOW = 60;
const START_YEAR = 2026;
const START_MONTH = 7; // August (0-indexed)

export function renderCalendar(year: number, month: number, selectedDate: string): string {
  const now = new Date();
  const todayStr = formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());
  const weekdays = getWeekdayLabels();

  // Show 60 months (5 years) starting from August 2026
  let monthsHTML = '';
  for (let i = 0; i < MONTHS_TO_SHOW; i++) {
    const m = (START_MONTH + i) % 12;
    const y = START_YEAR + Math.floor((START_MONTH + i) / 12);
    const isCurrentMonth = (y === year && m === month);
    monthsHTML += renderMonthBlock(y, m, selectedDate, todayStr, weekdays, isCurrentMonth);
  }

  return `
    <div class="flex flex-col h-full min-w-0 bg-[#1a1816]">
      <div id="calendar-container" class="flex-1 overflow-y-auto custom-scrollbar" style="touch-action: none; overscroll-behavior: none;">
        ${monthsHTML}
      </div>
    </div>
  `;
}

function renderMonthBlock(
  year: number,
  month: number,
  selectedDate: string,
  todayStr: string,
  weekdays: string[],
  isCurrentMonth: boolean,
): string {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const prevYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevDaysInMonth = getDaysInMonth(prevYear, prevMonth);
  const nextYear = month === 11 ? year + 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;

  const eventCounts = getEventCountByDate(year, month);

  // Weekday header
  const weekdayHeader = weekdays
    .map((d, i) => {
      const colBg = i % 2 === 1 ? 'bg-white/[0.02]' : '';
      return `<div class="text-center text-xs font-medium text-morandi-dim py-2 ${colBg}">${d}</div>`;
    })
    .join('');

  // Build cells
  let cells = '';
  let colIndex = 0;

  // Previous month trailing days
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = prevDaysInMonth - i;
    const dateStr = formatDateStr(prevYear, prevMonth, day);
    const count = getEventCountByDate(prevYear, prevMonth).get(dateStr) ?? 0;
    cells += buildDayCell(day, dateStr, true, count, false, false, colIndex % 7);
    colIndex++;
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateStr(year, month, day);
    const count = eventCounts.get(dateStr) ?? 0;
    const isSelected = dateStr === selectedDate;
    const isTodayCell = dateStr === todayStr;
    cells += buildDayCell(day, dateStr, false, count, isSelected, isTodayCell, colIndex % 7);
    colIndex++;
  }

  // Next month leading days
  const totalCells = firstDay - 1 + daysInMonth;
  const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let day = 1; day <= remaining; day++) {
    const dateStr = formatDateStr(nextYear, nextMonth, day);
    const count = getEventCountByDate(nextYear, nextMonth).get(dateStr) ?? 0;
    cells += buildDayCell(day, dateStr, true, count, false, false, colIndex % 7);
    colIndex++;
  }

  const monthName = getMonthName(month);
  const highlightBg = isCurrentMonth ? 'bg-morandi-rose/[0.04]' : '';

  return `
    <div class="month-block ${highlightBg}" data-year="${year}" data-month="${month}">
      <div class="flex items-center justify-between px-5 py-2.5">
        <span class="text-lg font-bold text-morandi-text/80 tracking-tight">${year}年${monthName}</span>
      </div>
      <div class="grid grid-cols-7 border-b border-morandi-border/20 px-1">
        ${weekdayHeader}
      </div>
      <div class="grid grid-cols-7 auto-rows-fr px-1">
        ${cells}
      </div>
    </div>
  `;
}

function buildDayCell(
  day: number,
  dateStr: string,
  isOtherMonth: boolean,
  eventCount: number,
  isSelected: boolean,
  isToday: boolean,
  colIndex: number,
): string {
  const colBg = colIndex % 2 === 1 ? 'bg-white/[0.02]' : '';
  const dimClass = isOtherMonth ? 'text-morandi-dim/40' : '';
  const todayClass = isToday ? 'text-morandi-rose font-bold' : '';
  const todayBg = isToday ? 'bg-morandi-rose/15 ring-2 ring-morandi-rose/50 rounded-lg' : '';
  const selectedClass = isSelected ? 'bg-morandi-rose/20' : '';

  const dots = Array.from({ length: Math.min(eventCount, 25) }, () =>
    `<span class="w-1 h-1 rounded-full bg-morandi-rose inline-block"></span>`
  ).join('');

  return `
    <div class="cal-day-cell relative flex flex-col items-center justify-center min-h-[52px] cursor-pointer hover:bg-white/[0.04] ${colBg} ${todayBg} ${selectedClass}"
         data-date="${dateStr}" draggable="false">
      <span class="absolute top-1 left-1.5 text-sm ${dimClass} ${todayClass}">${day}</span>
      ${eventCount > 0 ? `<div class="flex flex-wrap justify-center gap-1 w-10">${dots}</div>` : ''}
    </div>
  `;
}

export function bindCalendarEvents(
  year: number,
  month: number,
  selectedDate: string,
  onSelectDate: (date: string) => void,
  onDragStartTodo: (e: DragEvent, date: string, todoId: string) => void,
  onDragStartEvent: (e: DragEvent, eventId: string) => void,
  onDropEvent: (date: string, eventId: string) => void,
  onAddEvent: (title: string) => void,
): void {
  // Scroll to current month block only on initial load
  const container = document.getElementById('calendar-container');
  if (container && !container.dataset.scrolled) {
    container.dataset.scrolled = 'true';
    const monthBlocks = container.querySelectorAll('.month-block');
    const now = new Date();
    let currentBlockIndex = -1;
    for (let i = 0; i < monthBlocks.length; i++) {
      const block = monthBlocks[i] as HTMLElement;
      const by = parseInt(block.dataset.year || '0');
      const bm = parseInt(block.dataset.month || '0');
      if (by === now.getFullYear() && bm === now.getMonth()) {
        currentBlockIndex = i;
        break;
      }
    }
    if (currentBlockIndex >= 0 && monthBlocks[currentBlockIndex]) {
      setTimeout(() => {
        (monthBlocks[currentBlockIndex] as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }

  // Day cell click
  document.querySelectorAll('.cal-day-cell').forEach(cell => {
    const el = cell as HTMLElement;
    el.addEventListener('click', () => {
      const date = el.dataset.date;
      if (date) onSelectDate(date);
    });

    // Drop zone for todos and events
    el.addEventListener('dragover', (e: DragEvent) => {
      e.preventDefault();
      el.classList.add('ring-1', 'ring-morandi-rose/50');
    });
    el.addEventListener('dragleave', () => {
      el.classList.remove('ring-1', 'ring-morandi-rose/50');
    });
    el.addEventListener('drop', (e: DragEvent) => {
      e.preventDefault();
      el.classList.remove('ring-1', 'ring-morandi-rose/50');
      const date = el.dataset.date;
      if (!date) return;
      const todoId = e.dataTransfer?.getData('text/plain');
      if (todoId) onDragStartTodo(e, date, todoId);
      const eventId = e.dataTransfer?.getData('application/event');
      if (eventId && date) onDropEvent(date, eventId);
    });
  });

  // Event card drag
  document.querySelectorAll('.event-card').forEach(card => {
    const el = card as HTMLElement;
    el.addEventListener('dragstart', (e: DragEvent) => {
      const id = el.dataset.eventId;
      if (id) onDragStartEvent(e, id);
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('opacity-40');
    });
  });
}

export function updateCalendarDots(): void {
  // Get all events and count by date
  const allEvents = getEvents();
  const eventCounts = new Map<string, number>();
  for (const e of allEvents) {
    eventCounts.set(e.date, (eventCounts.get(e.date) ?? 0) + 1);
  }
  document.querySelectorAll('.cal-day-cell').forEach((cell) => {
    const el = cell as HTMLElement;
    const dateStr = el.dataset.date;
    if (!dateStr) return;
    const count = eventCounts.get(dateStr) || 0;
    // Update dots
    const existingDots = el.querySelector('.event-dots');
    if (count > 0) {
      const dots = Array.from({ length: Math.min(count, 25) }, () =>
        `<span class="w-1 h-1 rounded-full bg-morandi-rose inline-block"></span>`
      ).join('');
      if (existingDots) {
        existingDots.innerHTML = dots;
      } else {
        const dotsDiv = document.createElement('div');
        dotsDiv.className = 'event-dots flex flex-wrap justify-center gap-1 w-10';
        dotsDiv.innerHTML = dots;
        el.appendChild(dotsDiv);
      }
    } else {
      if (existingDots) {
        existingDots.remove();
      }
    }
  });
}

export function renderEventList(
  year: number,
  month: number,
  selectedDate: string,
  onSelectDate: (date: string) => void,
  onToggleComplete: (id: string) => void,
  onDeleteEvent: (id: string) => void,
  onEditEvent: (id: string, title: string) => void,
  onAddEvent: (title: string) => void,
  onDragStartEvent: (e: DragEvent, eventId: string) => void,
  onDropTodo: (eventId: string) => void,
): string {
  const events = getEventsByDate(selectedDate);
  events.sort((a: ScheduleEvent, b: ScheduleEvent) => (a.time || '').localeCompare(b.time || ''));

  const dateObj = new Date(selectedDate + 'T00:00:00');
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const dateLabel = `${dateObj.getMonth() + 1}月${dateObj.getDate()}日 ${weekdays[dateObj.getDay()]}`;

  const eventCards = events.map(e => {
    const doneClass = e.completed ? 'line-through text-morandi-dim/50' : 'text-morandi-text';
    const checkBg = e.completed ? 'bg-morandi-sage border-morandi-sage' : 'border-morandi-border';
    const checkIcon = e.completed
      ? `<svg class="w-3 h-3 text-[#1a1816]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>`
      : '';
    return `
      <div class="event-card flex items-center gap-3 px-3 py-2.5 rounded-lg bg-morandi-surface/50 hover:bg-morandi-surface group transition-colors duration-200 cursor-grab active:cursor-grabbing"
           data-event-id="${e.id}" draggable="true">
        <button class="toggle-btn flex-shrink-0 w-5 h-5 rounded border ${checkBg} flex items-center justify-center transition-colors duration-200"
                data-id="${e.id}">${checkIcon}</button>
        <span class="flex-1 text-sm ${doneClass} truncate">${e.title}</span>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button class="edit-btn w-6 h-6 rounded flex items-center justify-center text-morandi-dim hover:text-morandi-text hover:bg-white/5 transition-colors"
                  data-id="${e.id}" title="编辑">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
          </button>
          <button class="delete-btn w-6 h-6 rounded flex items-center justify-center text-morandi-dim hover:text-morandi-delete hover:bg-white/5 transition-colors"
                  data-id="${e.id}" title="删除">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>
      </div>
    `;
  }).join('');

  const emptyState = events.length === 0
    ? `<div class="flex flex-col items-center justify-center py-12 text-morandi-dim/40">
         <svg class="w-12 h-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
         <span class="text-sm">暂无日程</span>
       </div>`
    : '';

  return `
    <div class="flex flex-col h-full min-w-0 bg-[#1a1816]">
      <div class="flex flex-col items-center justify-center px-5 py-3 border-b border-morandi-border/30">
        <h3 class="text-sm font-semibold text-morandi-text">${dateLabel}</h3>
        <span class="text-xs text-morandi-dim mt-0.5">${events.length} 项日程</span>
      </div>
      <div id="event-list" class="flex-1 overflow-y-auto custom-scrollbar px-3 py-2 space-y-1.5">
        ${emptyState}
        ${eventCards}
      </div>
      <div class="px-3 py-2.5 border-t border-morandi-border/30">
        <form id="event-add-form" class="flex gap-2">
          <input id="event-title-input" type="text" placeholder="添加日程..."
                 class="flex-1 bg-morandi-surface/60 border border-morandi-border/40 rounded-lg px-3 py-2 text-sm text-morandi-text placeholder-morandi-dim/50 outline-none focus:border-morandi-accent/50 transition-colors" />
          <button type="submit"
                  class="px-4 py-2 bg-morandi-accent/20 text-morandi-accent rounded-lg text-sm font-medium hover:bg-morandi-accent/30 transition-colors">添加</button>
        </form>
      </div>
    </div>
  `;
}

export function bindEventListEvents(
  year: number,
  month: number,
  selectedDate: string,
  onSelectDate: (date: string) => void,
  onToggleComplete: (id: string) => void,
  onDeleteEvent: (id: string) => void,
  onEditEvent: (id: string, title: string) => void,
  onAddEvent: (title: string) => void,
  onDragStartEvent: (e: DragEvent, eventId: string) => void,
  onDropTodo: (eventId: string) => void,
): void {
  // Toggle complete
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    const el = btn as HTMLElement;
    el.addEventListener('click', () => {
      const id = el.dataset.id;
      if (id) onToggleComplete(id);
    });
  });

  // Delete
  document.querySelectorAll('.delete-btn').forEach(btn => {
    const el = btn as HTMLElement;
    el.addEventListener('click', () => {
      const id = el.dataset.id;
      if (id) onDeleteEvent(id);
    });
  });

  // Edit
  document.querySelectorAll('.edit-btn').forEach(btn => {
    const el = btn as HTMLElement;
    el.addEventListener('click', () => {
      const id = el.dataset.id;
      if (id) {
        const card = el.closest('.event-card') as HTMLElement;
        const titleEl = card?.querySelector('span.flex-1');
        const currentTitle = titleEl?.textContent || '';
        const newTitle = prompt('编辑日程', currentTitle);
        if (newTitle !== null && newTitle.trim()) {
          onEditEvent(id, newTitle.trim());
        }
      }
    });
  });

  // Add event form
  const form = document.getElementById('event-add-form') as HTMLFormElement;
  const input = document.getElementById('event-title-input') as HTMLInputElement;
  if (form && input) {
    form.addEventListener('submit', (e: Event) => {
      e.preventDefault();
      const title = input.value.trim();
      if (title) {
        onAddEvent(title);
        input.value = '';
      }
    });
  }

  // Event card drag
  document.querySelectorAll('.event-card').forEach(card => {
    const el = card as HTMLElement;
    el.addEventListener('dragstart', (e: DragEvent) => {
      const id = el.dataset.eventId;
      if (id) {
        e.dataTransfer?.setData('application/event', id);
        el.classList.add('opacity-40');
      }
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('opacity-40');
    });
  });
}
