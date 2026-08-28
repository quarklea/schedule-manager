import { getWeekdayLabels, getMonthName, formatDateStr, getDaysInMonth, getFirstDayOfWeek } from '../utils';
import { getEventCountByDate, getEventsByDate, getEvents } from '../storage';
import type { ScheduleEvent } from '../types';

const VISIBLE_MONTHS = 3;

// Track the current range of months being displayed
let rangeStartYear: number;
let rangeStartMonth: number;

function initRange(): void {
  const now = new Date();
  // Start from current month - 1
  rangeStartMonth = now.getMonth() - 1;
  rangeStartYear = now.getFullYear();
  if (rangeStartMonth < 0) {
    rangeStartMonth += 12;
    rangeStartYear -= 1;
  }
}

export function renderCalendar(year: number, month: number, selectedDate: string): string {
  const now = new Date();
  const todayStr = formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());
  const weekdays = getWeekdayLabels();

  initRange();

  let monthsHTML = '';
  for (let i = 0; i < VISIBLE_MONTHS; i++) {
    const m = (rangeStartMonth + i) % 12;
    const y = rangeStartYear + Math.floor((rangeStartMonth + i) / 12);
    const isCurrentMonth = (y === now.getFullYear() && m === now.getMonth());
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
  const weekdayHeader = weekdays.map((d, i) => {
    const bg = i % 2 === 1 ? 'bg-white/[0.02]' : '';
    return `<div class="py-1.5 text-center text-[0.65rem] text-morandi-text-secondary ${bg}">${d}</div>`;
  }).join('');

  // Calendar grid
  let cellsHTML = '';
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    const col = i % 7;
    const colBg = col % 2 === 1 ? 'bg-white/[0.02]' : '';

    if (i < firstDay) {
      // Previous month days
      const prevDate = prevDaysInMonth - firstDay + i + 1;
      const dateStr = formatDateStr(prevYear, prevMonth, prevDate);
      const count = eventCounts.get(dateStr) || 0;
      cellsHTML += buildDayCell(prevDate, dateStr, count, selectedDate, todayStr, true, colBg, year, month);
    } else if (i >= firstDay + daysInMonth) {
      // Next month days
      const nextDate = i - firstDay - daysInMonth + 1;
      const dateStr = formatDateStr(nextYear, nextMonth, nextDate);
      const count = eventCounts.get(dateStr) || 0;
      cellsHTML += buildDayCell(nextDate, dateStr, count, selectedDate, todayStr, true, colBg, year, month);
    } else {
      // Current month days
      const date = i - firstDay + 1;
      const dateStr = formatDateStr(year, month, date);
      const count = eventCounts.get(dateStr) || 0;
      const isToday = dateStr === todayStr;
      cellsHTML += buildDayCell(date, dateStr, count, selectedDate, todayStr, false, colBg, year, month);
    }
  }

  const highlightBg = isCurrentMonth ? 'bg-morandi-rose/[0.04]' : '';
  const monthLabel = `${year}年${month + 1}月`;

  return `
    <div class="month-block ${highlightBg}" data-year="${year}" data-month="${month}">
      <div class="px-3 pt-3 pb-1">
        <span class="text-2xl font-light text-morandi-text-primary">${monthLabel}</span>
      </div>
      <div class="grid grid-cols-7 border-b border-morandi-border/40 px-1">
        ${weekdayHeader}
      </div>
      <div id="calendar-grid" class="grid grid-cols-7 flex-1 auto-rows-fr px-1">
        ${cellsHTML}
      </div>
    </div>
  `;
}

function buildDayCell(
  date: number,
  dateStr: string,
  eventCount: number,
  selectedDate: string,
  todayStr: string,
  isOtherMonth: boolean,
  colBg: string,
  year: number,
  month: number,
): string {
  const isToday = dateStr === todayStr;
  const isSelected = dateStr === selectedDate;

  let cellBg = colBg;
  let textClass = 'text-morandi-text-primary';
  let ringClass = '';

  if (isOtherMonth) {
    textClass = 'text-morandi-text-dim';
  }

  if (isToday) {
    cellBg = 'bg-morandi-rose/15';
    textClass = 'text-morandi-rose font-bold';
    ringClass = 'ring-2 ring-morandi-rose/50 rounded-lg';
  }

  if (isSelected && !isToday) {
    cellBg = 'bg-morandi-rose/20';
  }

  // Dots
  let dotsHTML = '';
  if (eventCount > 0) {
    const maxDots = Math.min(eventCount, 25);
    const dotItems: string[] = [];
    for (let i = 0; i < maxDots; i++) {
      dotItems.push(`<div class="w-1 h-1 rounded-full bg-morandi-accent"></div>`);
    }
    dotsHTML = `<div class="grid grid-cols-5 gap-1 w-10 mt-0.5">${dotItems.join('')}</div>`;
  }

  return `
    <div class="cal-day-cell relative flex flex-col items-center justify-center min-h-[44px] cursor-pointer hover:bg-white/[0.04] ${cellBg} ${ringClass}"
         data-date="${dateStr}" data-year="${year}" data-month="${month}">
      <span class="absolute top-1 left-1.5 text-xs ${textClass}">${date}</span>
      ${dotsHTML}
    </div>
  `;
}

export function bindCalendarEvents(
  selectedDate: string,
  onSelectDate: (date: string) => void,
  onDragStartTodo: (e: DragEvent, date: string, todoId: string) => void,
  onDragStartEvent: (e: DragEvent, eventId: string) => void,
  onDropEvent: (date: string, eventId: string) => void,
  onAddEvent: (title: string) => void,
): void {
  const container = document.getElementById('calendar-container');
  if (!container) return;

  // Scroll to current month block only on initial load
  if (!container.dataset.scrolled) {
    container.dataset.scrolled = 'true';
    const monthBlocks = container.querySelectorAll('.month-block');
    const now = new Date();
    for (let i = 0; i < monthBlocks.length; i++) {
      const block = monthBlocks[i] as HTMLElement;
      const by = parseInt(block.dataset.year || '0');
      const bm = parseInt(block.dataset.month || '0');
      if (by === now.getFullYear() && bm === now.getMonth()) {
        setTimeout(() => {
          (monthBlocks[i] as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
        break;
      }
    }
  }

  // Infinite scroll: load more months when scrolling near edges
  let isLoading = false;
  let scrollTimer: ReturnType<typeof setTimeout> | null = null;
  container.addEventListener('scroll', () => {
    if (isLoading) return;
    if (scrollTimer) return;
    scrollTimer = setTimeout(() => { scrollTimer = null; }, 50);

    const scrollTop = container.scrollTop;
    const scrollHeight = container.scrollHeight;
    const clientHeight = container.clientHeight;

    // Check if scrolled near top (load previous month)
    if (scrollTop < 50) {
      isLoading = true;
      const prevHeight = container.scrollHeight;
      loadPreviousMonth(container, selectedDate, todayStr(), getWeekdayLabels());
      const newHeight = container.scrollHeight;
      container.scrollTop = scrollTop + (newHeight - prevHeight);
      setTimeout(() => { isLoading = false; }, 80);
    }

    // Check if scrolled near bottom (load next month)
    if (scrollHeight - scrollTop - clientHeight < 50) {
      isLoading = true;
      const firstBlock = container.querySelector('.month-block') as HTMLElement;
      const firstBlockHeight = firstBlock ? firstBlock.offsetHeight : 0;
      loadNextMonth(container, selectedDate, todayStr(), getWeekdayLabels());
      container.scrollTop = Math.max(0, scrollTop - firstBlockHeight);
      setTimeout(() => { isLoading = false; }, 80);
    }
  });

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

function todayStr(): string {
  const now = new Date();
  return formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());
}

function loadPreviousMonth(
  container: HTMLElement,
  selectedDate: string,
  todayStr: string,
  weekdays: string[],
): void {
  // Move range start back by 1 month using Date math
  const newStart = new Date(rangeStartYear, rangeStartMonth - 1, 1);
  rangeStartMonth = newStart.getMonth();
  rangeStartYear = newStart.getFullYear();

  const now = new Date();
  const m = rangeStartMonth;
  const y = rangeStartYear;
  const isCurrentMonth = (y === now.getFullYear() && m === now.getMonth());

  const monthHTML = renderMonthBlock(y, m, selectedDate, todayStr, weekdays, isCurrentMonth);

  // Insert at the beginning
  container.insertAdjacentHTML('afterbegin', monthHTML);

  // Remove the last month block to keep VISIBLE_MONTHS count
  const blocks = container.querySelectorAll('.month-block');
  if (blocks.length > VISIBLE_MONTHS) {
    blocks[blocks.length - 1].remove();
  }

  // Rebind events for new cells
  rebindCellEvents(container, selectedDate);
}

function loadNextMonth(
  container: HTMLElement,
  selectedDate: string,
  todayStr: string,
  weekdays: string[],
): void {
  // Calculate the next month after current range using Date math
  const endMonth = rangeStartMonth + VISIBLE_MONTHS; // 0-based month index from rangeStartYear
  const nextDate = new Date(rangeStartYear, endMonth, 1);
  const nextY = nextDate.getFullYear();
  const nextM = nextDate.getMonth();

  const now = new Date();
  const isCurrentMonth = (nextY === now.getFullYear() && nextM === now.getMonth());

  const monthHTML = renderMonthBlock(nextY, nextM, selectedDate, todayStr, weekdays, isCurrentMonth);

  // Append at the end
  container.insertAdjacentHTML('beforeend', monthHTML);

  // Remove the first month block to keep VISIBLE_MONTHS count
  const blocks = container.querySelectorAll('.month-block');
  if (blocks.length > VISIBLE_MONTHS) {
    blocks[0].remove();
  }

  // Update range start to shift forward by 1 month using Date math
  const newStart = new Date(rangeStartYear, rangeStartMonth + 1, 1);
  rangeStartMonth = newStart.getMonth();
  rangeStartYear = newStart.getFullYear();

  // Rebind events for new cells
  rebindCellEvents(container, selectedDate);
}

function rebindCellEvents(container: HTMLElement, selectedDate: string): void {
  const today = todayStr();

  container.querySelectorAll('.cal-day-cell').forEach(cell => {
    const el = cell as HTMLElement;
    if (el.dataset.bound) return;
    el.dataset.bound = 'true';

    el.addEventListener('click', () => {
      const date = el.dataset.date;
      if (date) {
        // Update selected state
        container.querySelectorAll('.cal-day-cell').forEach(c => {
          const ce = c as HTMLElement;
          const isTodayCell = ce.dataset.date === today;
          if (!isTodayCell) {
            ce.classList.remove('bg-morandi-rose/20');
          }
        });
        el.classList.add('bg-morandi-rose/20');
      }
    });

    el.addEventListener('dragover', (e: DragEvent) => {
      e.preventDefault();
      el.classList.add('ring-1', 'ring-morandi-rose/50');
    });
    el.addEventListener('dragleave', () => {
      el.classList.remove('ring-1', 'ring-morandi-rose/50');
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
    const date = el.dataset.date;
    if (!date) return;
    const count = eventCounts.get(date) || 0;
    const dotsContainer = el.querySelector('.grid.grid-cols-5');
    if (!dotsContainer) return;

    if (count === 0) {
      dotsContainer.remove();
    } else {
      const maxDots = Math.min(count, 25);
      const dotItems: string[] = [];
      for (let i = 0; i < maxDots; i++) {
        dotItems.push(`<div class="w-1 h-1 rounded-full bg-morandi-accent"></div>`);
      }
      dotsContainer.innerHTML = dotItems.join('');
    }
  });
}

export function renderEventList(
  selectedDate: string,
  events: ScheduleEvent[],
  onToggle: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void,
  onDragStartEvent: (e: DragEvent, eventId: string) => void,
  onAddEvent: (title: string) => void,
  onDropEvent: (date: string, eventId: string) => void,
  onDragStartTodo: (e: DragEvent, todoId: string) => void,
  onDropTodo: (e: DragEvent, todoId: string) => void,
): string {
  const dateObj = new Date(selectedDate + 'T00:00:00');
  const month = dateObj.getMonth() + 1;
  const day = dateObj.getDate();
  const weekdays = getWeekdayLabels();
  const weekdayName = weekdays[dateObj.getDay() === 0 ? 6 : dateObj.getDay() - 1];
  const dateLabel = `${month}月${day}日 ${weekdayName}`;

  const sorted = [...events].sort((a: ScheduleEvent, b: ScheduleEvent) => (a.time || '').localeCompare(b.time || ''));

  let eventsHTML = '';
  for (const event of sorted) {
    const completedClass = event.completed ? 'line-through text-morandi-text-dim' : 'text-morandi-text-primary';
    eventsHTML += `
      <div class="event-card group flex items-center gap-2.5 py-2.5 px-3 rounded-lg hover:bg-white/[0.03] transition-colors cursor-grab"
           data-event-id="${event.id}" draggable="true">
        <button class="toggle-btn flex-shrink-0 w-4.5 h-4.5 rounded border ${event.completed ? 'bg-morandi-success border-morandi-success' : 'border-morandi-border'} flex items-center justify-center transition-colors" data-id="${event.id}">
          ${event.completed ? '<svg class="w-3 h-3 text-[#1a1816]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>' : ''}
        </button>
        <span class="flex-1 text-sm ${completedClass}">${event.title}</span>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button class="edit-btn p-1 text-morandi-text-secondary hover:text-morandi-accent transition-colors" data-id="${event.id}">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
          </button>
          <button class="delete-btn p-1 text-morandi-text-secondary hover:text-morandi-delete transition-colors" data-id="${event.id}">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  const countText = sorted.length > 0 ? `${sorted.length} 项日程` : '暂无日程';

  return `
    <div class="flex flex-col h-full">
      <div class="flex-shrink-0 py-3 text-center border-b border-morandi-border/40">
        <div class="text-sm font-medium text-morandi-text-primary">${dateLabel}</div>
        <div class="text-xs text-morandi-text-secondary mt-0.5">${countText}</div>
      </div>
      <div class="flex-1 overflow-y-auto custom-scrollbar px-2 py-1 space-y-0.5">
        ${sorted.length === 0 ? '<div class="flex items-center justify-center h-full text-morandi-text-dim text-sm">暂无日程</div>' : eventsHTML}
      </div>
      <div class="flex-shrink-0 p-2 border-t border-morandi-border/40">
        <div class="flex items-center gap-2">
          <input type="text" id="event-input" placeholder="输入日程标题..." class="flex-1 bg-morandi-surface rounded-lg px-3 py-2 text-sm text-morandi-text-primary placeholder-morandi-text-dim border border-morandi-border/50 focus:outline-none focus:border-morandi-accent/50 transition-colors" />
          <button id="event-add-btn" class="flex-shrink-0 px-3 py-2 bg-morandi-accent text-[#2a2725] text-sm font-medium rounded-lg hover:opacity-90 transition-opacity">添加</button>
        </div>
      </div>
    </div>
  `;
}

export function bindEventListEvents(
  onToggle: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void,
  onDragStartEvent: (e: DragEvent, eventId: string) => void,
  onAddEvent: (title: string) => void,
  onDropEvent: (date: string, eventId: string) => void,
  onDragStartTodo: (e: DragEvent, todoId: string) => void,
  onDropTodo: (e: DragEvent, todoId: string) => void,
): void {
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    (btn as HTMLElement).addEventListener('click', (e: Event) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (id) onToggle(id);
    });
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    (btn as HTMLElement).addEventListener('click', (e: Event) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (id) onEdit(id);
    });
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    (btn as HTMLElement).addEventListener('click', (e: Event) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).dataset.id;
      if (id) onDelete(id);
    });
  });

  // Add event
  const addBtn = document.getElementById('event-add-btn');
  const input = document.getElementById('event-input') as HTMLInputElement;
  if (addBtn && input) {
    addBtn.addEventListener('click', () => {
      const title = input.value.trim();
      if (title) {
        onAddEvent(title);
        input.value = '';
      }
    });
    input.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        const title = input.value.trim();
        if (title) {
          onAddEvent(title);
          input.value = '';
        }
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
