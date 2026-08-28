import { getWeekdayLabels, getMonthName, formatDateStr, getDaysInMonth, getFirstDayOfWeek } from '../utils';
import { getEventCountByDate, getEventsByDate } from '../storage';
import type { ScheduleEvent } from '../types';

function renderSingleMonth(
  year: number,
  month: number,
  selectedDate: string,
  todayStr: string,
): string {
  const weekdays = getWeekdayLabels();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const prevMonthDays = getDaysInMonth(year, month - 1);
  const eventCounts = getEventCountByDate(year, month);
  const now = new Date();

  let currentWeekRow = -1;
  if (now.getFullYear() === year && now.getMonth() === month) {
    const todayCol = getFirstDayOfWeek(year, month) + (now.getDate() - 1);
    currentWeekRow = Math.floor(todayCol / 7);
  }

  let cells = '';
  let colIndex = 0;

  for (let i = firstDay - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const dateStr = formatDateStr(year, month - 1, day);
    const rowIdx = Math.floor(colIndex / 7);
    cells += buildDayCell(day, dateStr, true, 0, false, false, colIndex % 7, rowIdx === currentWeekRow);
    colIndex++;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateStr(year, month, day);
    const count = eventCounts.get(dateStr) ?? 0;
    const isSelected = dateStr === selectedDate;
    const isTodayCell = dateStr === todayStr;
    const rowIdx = Math.floor(colIndex / 7);
    cells += buildDayCell(day, dateStr, false, count, isSelected, isTodayCell, colIndex % 7, rowIdx === currentWeekRow);
    colIndex++;
  }

  const totalCells = firstDay + daysInMonth;
  const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let day = 1; day <= remaining; day++) {
    const dateStr = formatDateStr(year, month + 1, day);
    const rowIdx = Math.floor(colIndex / 7);
    cells += buildDayCell(day, dateStr, true, 0, false, false, colIndex % 7, rowIdx === currentWeekRow);
    colIndex++;
  }

  const weekdayHeader = weekdays
    .map((d, i) => {
      const colBg = i % 2 === 1 ? 'bg-white/[0.02]' : '';
      return `<div class="text-center text-xs font-medium text-morandi-dim py-2 ${colBg}">${d}</div>`;
    })
    .join('');

  const monthColors = [
    'bg-[#2a2725]', 'bg-[#2b2826]', 'bg-[#29272a]', 'bg-[#2a2825]',
    'bg-[#282a27]', 'bg-[#2a2725]', 'bg-[#2b2826]', 'bg-[#29272a]',
    'bg-[#2a2825]', 'bg-[#282a27]', 'bg-[#2a2725]', 'bg-[#2b2826]',
  ];
  const monthBg = monthColors[month] || 'bg-[#2a2725]';

  return `
    <div data-month-section class="${monthBg} transition-colors duration-500">
      <div class="flex items-center justify-center px-5 py-3">
        <h3 class="text-sm font-semibold text-morandi-muted tracking-tight">${year}年${getMonthName(month)}</h3>
      </div>
      <div class="grid grid-cols-7 border-b border-morandi-border/30 px-1">
        ${weekdayHeader}
      </div>
      <div class="grid grid-cols-7 auto-rows-fr px-1">
        ${cells}
      </div>
    </div>
  `;
}

export function renderCalendar(year: number, month: number, selectedDate: string): string {
  const now = new Date();
  const todayStr = formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());

  const prevYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;
  const nextYear = month === 11 ? year + 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;

  const prevHtml = renderSingleMonth(prevYear, prevMonth, selectedDate, todayStr);
  const curHtml = renderSingleMonth(year, month, selectedDate, todayStr);
  const nextHtml = renderSingleMonth(nextYear, nextMonth, selectedDate, todayStr);

  return `
    <div class="flex flex-col h-full min-w-0">
      <div id="cal-header" class="flex items-center justify-between px-5 py-3 border-b border-morandi-border/30">
        <button id="prev-month" class="p-2 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/60 transition-colors duration-200">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <h2 id="current-month" class="text-base font-semibold text-morandi-text tracking-tight">${year}年${getMonthName(month)}</h2>
        <button id="next-month" class="p-2 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/60 transition-colors duration-200">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
      <div id="calendar-container" class="flex-1 overflow-y-auto custom-scrollbar">
        ${prevHtml}
        <div class="border-t border-morandi-border/20"></div>
        ${curHtml}
        <div class="border-t border-morandi-border/20"></div>
        ${nextHtml}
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
  isTodayCell: boolean,
  colIndex: number,
  isCurrentWeek: boolean,
): string {
  const colBg = colIndex % 2 === 1 ? 'bg-white/[0.02]' : '';
  const weekBg = isCurrentWeek ? 'bg-morandi-rose/[0.06]' : '';
  const base = `calendar-day calendar-drop-zone flex flex-col items-center justify-center cursor-pointer transition-all duration-200 relative ${colBg} ${weekBg}`;

  let state = '';
  if (isOtherMonth) {
    state = 'text-morandi-border hover:bg-morandi-surface/30';
  } else if (isSelected) {
    state = 'bg-morandi-rose/15 ring-1 ring-morandi-rose/40 text-morandi-sand';
  } else if (isTodayCell) {
    state = 'bg-morandi-surface/60 text-morandi-rose hover:bg-morandi-surface/80';
  } else {
    state = 'text-morandi-muted hover:bg-morandi-surface/50';
  }

  const maxDots = 25;
  const dotCount = Math.min(eventCount, maxDots);
  let dotsHtml = '';
  if (!isOtherMonth && dotCount > 0) {
    const dot = '<div class="w-1.5 h-1.5 rounded-full bg-morandi-rose"></div>';
    dotsHtml = '<div class="grid grid-cols-5 gap-1 w-12">' + dot.repeat(dotCount) + '</div>';
  }

  const dateClass = isOtherMonth
    ? 'text-morandi-border'
    : isSelected
      ? 'text-morandi-rose'
      : isTodayCell
        ? 'text-morandi-rose font-semibold'
        : 'text-morandi-muted';

  return `<div class="${base} ${state}" data-date="${dateStr}"><span class="absolute top-1 left-1.5 text-xs ${dateClass}">${day}</span>${dotsHtml}</div>`;
}

export function renderEventList(selectedDate: string): string {
  const events = getEventsByDate(selectedDate);
  events.sort((a: ScheduleEvent, b: ScheduleEvent) => a.time.localeCompare(b.time));

  const dateDisplay = formatSelectedDate(selectedDate);

  const eventCards = events.length === 0
    ? `<div class="flex flex-col items-center justify-center py-16 text-morandi-border">
        <svg class="w-12 h-12 mb-3 text-morandi-dim/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
        </svg>
        <p class="text-sm">暂无日程</p>
       </div>`
    : events
        .map(
          (e: ScheduleEvent) => `
        <div class="schedule-event group flex items-center gap-3 px-3 py-2.5 rounded-lg bg-morandi-surface/40 hover:bg-morandi-surface/70 transition-colors duration-200 cursor-grab active:cursor-grabbing" draggable="true" data-event-id="${e.id}">
          <button class="toggle-event flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors duration-200 ${
            e.completed
              ? 'bg-morandi-sage/20 border-morandi-sage text-morandi-sage'
              : 'border-morandi-border hover:border-morandi-rose'
          }" data-id="${e.id}">
            ${e.completed ? '<svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>' : ''}
          </button>
          <span class="flex-1 text-sm text-morandi-text truncate ${e.completed ? 'line-through text-morandi-dim' : ''}">${escapeHtml(e.title)}</span>
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0">
            <button class="edit-event p-1.5 rounded-md text-morandi-dim hover:text-morandi-rose hover:bg-morandi-surface transition-colors duration-200" data-id="${e.id}">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
              </svg>
            </button>
            <button class="delete-event p-1.5 rounded-md text-morandi-dim hover:text-morandi-dusty hover:bg-morandi-surface transition-colors duration-200" data-id="${e.id}">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          </div>
        </div>`,
        )
        .join('');

  return `
    <div class="flex flex-col h-full">
      <div class="flex items-center justify-between px-5 py-4 border-b border-morandi-border/40">
        <div>
          <h3 class="text-sm font-semibold text-morandi-text">${dateDisplay}</h3>
          <p class="text-xs text-morandi-dim mt-0.5">${events.length} 项日程</p>
        </div>
      </div>
      <div class="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
        ${eventCards}
      </div>
      <div class="px-3 py-2.5 border-t border-morandi-border/40">
        <form id="event-form" class="flex gap-2">
          <input type="text" id="event-input"
            class="flex-1 px-2.5 py-1.5 text-sm bg-morandi-surface/40 border border-morandi-border/40 rounded-lg text-morandi-text placeholder-morandi-dim focus:outline-none focus:border-morandi-rose/50 transition-colors duration-200"
            placeholder="添加日程..." />
          <button type="submit" class="px-3 py-1.5 text-sm font-medium text-morandi-rose bg-morandi-rose/10 hover:bg-morandi-rose/20 rounded-lg transition-colors duration-200">
            添加
          </button>
        </form>
      </div>
    </div>
  `;
}

function formatSelectedDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${weekdays[date.getDay()]}，${m}月${d}日`;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function bindCalendarEvents(
  onPrevMonth: () => void,
  onNextMonth: () => void,
  onSelectDate: (date: string) => void,
  onDropTodo?: (date: string, todoId: string) => void,
  onDropEvent?: (date: string, eventId: string) => void,
): void {
  document.getElementById('prev-month')?.addEventListener('click', onPrevMonth);
  document.getElementById('next-month')?.addEventListener('click', onNextMonth);

  // Scroll to current month on initial load
  const calendarContainer = document.getElementById('calendar-container');
  const monthSections = calendarContainer?.querySelectorAll('[data-month-section]');
  if (monthSections && monthSections.length >= 2) {
    // Scroll to the middle (current) month
    (monthSections[1] as HTMLElement).scrollIntoView({ block: 'start' });
  }

  document.querySelectorAll('.calendar-day').forEach((el) => {
    el.addEventListener('click', () => {
      const date = (el as HTMLElement).dataset.date;
      if (date) onSelectDate(date);
    });

    // Drop zone events
    if (onDropTodo || onDropEvent) {
      el.addEventListener('dragover', (e) => {
        e.preventDefault();
        const dragEvent = e as DragEvent;
        dragEvent.dataTransfer!.dropEffect = 'move';
        (el as HTMLElement).classList.add('ring-1', 'ring-morandi-rose/50', 'bg-morandi-rose/10');
      });
      el.addEventListener('dragleave', () => {
        (el as HTMLElement).classList.remove('ring-1', 'ring-morandi-rose/50', 'bg-morandi-rose/10');
      });
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        (el as HTMLElement).classList.remove('ring-1', 'ring-morandi-rose/50', 'bg-morandi-rose/10');
        const date = (el as HTMLElement).dataset.date;
        const dragData = (e as DragEvent).dataTransfer;
        if (!date || !dragData) return;

        // Todo dropped → create event
        const todoId = dragData.getData('text/plain');
        if (todoId && onDropTodo) {
          onDropTodo(date, todoId);
          return;
        }

        // Event dropped → move event to new date
        const eventId = dragData.getData('application/event');
        if (eventId && onDropEvent) {
          onDropEvent(date, eventId);
        }
      });
    }
  });
}

export function bindEventListEvents(
  onAdd: (title: string) => void,
  onToggle: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void,
  onDragStartEvent?: (eventId: string) => void,
): void {
  const form = document.getElementById('event-form') as HTMLFormElement | null;
  const input = document.getElementById('event-input') as HTMLInputElement | null;
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = input?.value.trim();
    if (!title) return;
    onAdd(title);
    if (input) input.value = '';
  });
  document.querySelectorAll('.toggle-event').forEach((el) => {
    el.addEventListener('click', () => {
      const id = (el as HTMLElement).dataset.id;
      if (id) onToggle(id);
    });
  });
  document.querySelectorAll('.edit-event').forEach((el) => {
    el.addEventListener('click', () => {
      const id = (el as HTMLElement).dataset.id;
      if (id) onEdit(id);
    });
  });
  document.querySelectorAll('.delete-event').forEach((el) => {
    el.addEventListener('click', () => {
      const id = (el as HTMLElement).dataset.id;
      if (id) onDelete(id);
    });
  });
  if (onDragStartEvent) {
    document.querySelectorAll('.schedule-event').forEach((el) => {
      el.addEventListener('dragstart', (e) => {
        const dragEvent = e as DragEvent;
        const eventId = (el as HTMLElement).dataset.eventId;
        if (eventId) {
          dragEvent.dataTransfer?.setData('application/event', eventId);
          dragEvent.dataTransfer!.effectAllowed = 'move';
          (el as HTMLElement).classList.add('opacity-40');
          onDragStartEvent(eventId);
        }
      });
      el.addEventListener('dragend', () => {
        (el as HTMLElement).classList.remove('opacity-40');
      });
    });
  }
}
