import { getWeekdayLabels, getMonthName, formatDateStr, getDaysInMonth, getFirstDayOfWeek } from '../utils';
import { getEventCountByDate, getEventsByDate } from '../storage';
import type { ScheduleEvent } from '../types';

export function renderCalendar(year: number, month: number, selectedDate: string): string {
  const now = new Date();
  const todayStr = formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());
  const weekdays = getWeekdayLabels();

  // Previous month info
  const prevYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevDaysInMonth = getDaysInMonth(prevYear, prevMonth);
  const firstDay = getFirstDayOfWeek(year, month); // 1=Mon ... 7=Sun

  // Current month info
  const daysInMonth = getDaysInMonth(year, month);
  const eventCounts = getEventCountByDate(year, month);
  const prevEventCounts = getEventCountByDate(prevYear, prevMonth);

  // Current week row (for highlighting)
  let currentWeekRow = -1;
  if (now.getFullYear() === year && now.getMonth() === month) {
    const todayCol = getFirstDayOfWeek(year, month) + (now.getDate() - 1);
    currentWeekRow = Math.floor(todayCol / 7);
  }

  // Weekday header
  const weekdayHeader = weekdays
    .map((d, i) => {
      const colBg = i % 2 === 1 ? 'bg-white/[0.02]' : '';
      return `<div class="text-center text-xs font-medium text-morandi-dim py-2 ${colBg}">${d}</div>`;
    })
    .join('');

  // Build cells: previous month trailing days + current month days + next month leading days
  let cells = '';
  let colIndex = 0;

  // Previous month trailing days (dimmed)
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = prevDaysInMonth - i;
    const dateStr = formatDateStr(prevYear, prevMonth, day);
    const count = prevEventCounts.get(dateStr) ?? 0;
    const rowIdx = Math.floor(colIndex / 7);
    cells += buildDayCell(day, dateStr, true, count, false, false, colIndex % 7, rowIdx === currentWeekRow);
    colIndex++;
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateStr(year, month, day);
    const count = eventCounts.get(dateStr) ?? 0;
    const isSelected = dateStr === selectedDate;
    const isTodayCell = dateStr === todayStr;
    const rowIdx = Math.floor(colIndex / 7);
    cells += buildDayCell(day, dateStr, false, count, isSelected, isTodayCell, colIndex % 7, rowIdx === currentWeekRow);
    colIndex++;
  }

  // Next month leading days (dimmed)
  const totalCells = firstDay - 1 + daysInMonth;
  const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  const nextYear = month === 11 ? year + 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;
  for (let day = 1; day <= remaining; day++) {
    const dateStr = formatDateStr(nextYear, nextMonth, day);
    const rowIdx = Math.floor(colIndex / 7);
    cells += buildDayCell(day, dateStr, true, 0, false, false, colIndex % 7, rowIdx === currentWeekRow);
    colIndex++;
  }

  // Month label (e.g., "09")
  const monthLabel = String(month + 1).padStart(2, '0');

  return `
    <div class="flex flex-col h-full min-w-0 bg-[#1a1816]">
      <div id="cal-header" class="flex items-center justify-between px-5 py-3 border-b border-morandi-border/30">
        <button id="prev-month" class="p-2 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/60 transition-colors duration-200">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <div class="text-center">
          <h2 id="current-month" class="text-xl font-bold text-morandi-text tracking-tight">${year}/${String(month + 1).padStart(2, '0')}</h2>
          <span class="text-xs text-morandi-dim">跨月视图</span>
        </div>
        <button id="next-month" class="p-2 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/60 transition-colors duration-200">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
      <div id="calendar-container" class="flex-1 overflow-y-auto custom-scrollbar">
        <div class="grid grid-cols-7 border-b border-morandi-border/30 px-1">
          ${weekdayHeader}
        </div>
        <div class="grid grid-cols-7 auto-rows-fr px-1">
          ${cells}
        </div>
        <div class="flex items-center px-5 py-3 mt-1">
          <span class="text-3xl font-bold text-morandi-muted/60 tracking-tight">${monthLabel}</span>
        </div>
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
  isCurrentWeek: boolean,
): string {
  const colBg = colIndex % 2 === 1 ? 'bg-white/[0.02]' : '';
  const dimClass = isOtherMonth ? 'text-morandi-dim/40' : '';
  const todayClass = isToday && !isOtherMonth ? 'text-morandi-rose font-bold' : '';
  const selectedRing = isSelected ? 'ring-1 ring-morandi-accent/50' : '';
  const weekBg = isCurrentWeek && !isSelected ? 'bg-morandi-accent/[0.04]' : '';

  // Build dots (5 per row, max 5 rows = 25)
  const dotCount = Math.min(eventCount, 25);
  const rows = Math.ceil(dotCount / 5);
  let dotsHtml = '';
  if (dotCount > 0) {
    for (let r = 0; r < rows; r++) {
      const dotsInRow = Math.min(5, dotCount - r * 5);
      dotsHtml += '<div class="flex justify-center gap-1">';
      for (let d = 0; d < dotsInRow; d++) {
        dotsHtml += '<div class="w-1.5 h-1.5 rounded-full bg-morandi-accent/70"></div>';
      }
      dotsHtml += '</div>';
    }
  }

  return `
    <div
      class="day-cell relative flex flex-col items-center justify-center py-2.5 cursor-pointer transition-colors duration-200 hover:bg-white/[0.04] ${colBg} ${weekBg} ${selectedRing}"
      data-date="${dateStr}"
    >
      <span class="text-sm ${dimClass} ${todayClass}">${day}</span>
      ${dotsHtml ? `<div class="mt-0.5 flex flex-col items-center gap-px">${dotsHtml}</div>` : ''}
    </div>
  `;
}

export function bindCalendarEvents(
  year: number,
  month: number,
  onSelectDate: (dateStr: string) => void,
  onPrevMonth: () => void,
  onNextMonth: () => void,
  onDropEvent: (eventId: string, newDate: string) => void,
): void {
  const container = document.getElementById('calendar-container');
  if (!container) return;

  // Wheel scroll on entire calendar area
  container.addEventListener('wheel', (e: WheelEvent) => {
    e.preventDefault();
    if (e.deltaY > 0) onNextMonth();
    else if (e.deltaY < 0) onPrevMonth();
  }, { passive: false });

  // Day cell clicks
  container.querySelectorAll('.day-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      const dateStr = cell.getAttribute('data-date');
      if (dateStr) onSelectDate(dateStr);
    });

    // Drag over (for dropping todos/events)
    cell.addEventListener('dragover', ((e: DragEvent) => {
      e.preventDefault();
      e.dataTransfer!.dropEffect = 'move';
      cell.classList.add('ring-2', 'ring-morandi-rose/50');
    }) as EventListener);

    cell.addEventListener('dragleave', (() => {
      cell.classList.remove('ring-2', 'ring-morandi-rose/50');
    }) as EventListener);

    cell.addEventListener('drop', ((e: DragEvent) => {
      e.preventDefault();
      cell.classList.remove('ring-2', 'ring-morandi-rose/50');
      const eventId = e.dataTransfer?.getData('application/event');
      const dateStr = cell.getAttribute('data-date');
      if (eventId && dateStr) {
        onDropEvent(eventId, dateStr);
      }
    }) as EventListener);
  });

  // Prev/Next buttons
  const prevBtn = document.getElementById('prev-month');
  const nextBtn = document.getElementById('next-month');
  if (prevBtn) prevBtn.addEventListener('click', onPrevMonth);
  if (nextBtn) nextBtn.addEventListener('click', onNextMonth);
}

export function renderEventList(
  dateStr: string,
  events: ScheduleEvent[],
  onToggle: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void,
  onDragStartEvent: (eventId: string) => void,
  onAdd: (title: string) => void,
): string {
  const now = new Date(dateStr + 'T00:00:00');
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const weekdayLabel = weekdays[now.getDay()];
  const monthLabel = monthNames[now.getMonth()];
  const day = now.getDate();

  const sorted = [...events].sort((a: ScheduleEvent, b: ScheduleEvent) => (a.time || '').localeCompare(b.time || ''));

  const eventsHtml = sorted.length === 0
    ? '<div class="text-center py-10 text-morandi-dim text-sm">暂无日程</div>'
    : sorted.map(e => `
      <div class="event-item group flex items-center gap-3 px-4 py-3 rounded-xl bg-morandi-surface/30 border border-morandi-border/20 transition-all duration-200 hover:border-morandi-border/40 ${e.completed ? 'opacity-50' : ''}" draggable="true" data-event-id="${e.id}">
        <button class="toggle-btn flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${e.completed ? 'bg-morandi-success border-morandi-success' : 'border-morandi-border hover:border-morandi-accent'}" data-id="${e.id}">
          ${e.completed ? '<svg class="w-3 h-3 text-morandi-bg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>' : ''}
        </button>
        <span class="flex-1 text-sm text-morandi-text ${e.completed ? 'line-through text-morandi-dim' : ''}">${e.title}</span>
        <div class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <button class="edit-btn p-1.5 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/60 transition-colors duration-200" data-id="${e.id}">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
          </button>
          <button class="delete-btn p-1.5 rounded-lg text-morandi-dim hover:text-morandi-delete hover:bg-morandi-delete/10 transition-colors duration-200" data-id="${e.id}">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
        </div>
      </div>
    `).join('');

  return `
    <div class="flex flex-col h-full min-w-0">
      <div class="flex items-center justify-between px-5 py-3 border-b border-morandi-border/30">
        <div>
          <h3 class="text-sm font-semibold text-morandi-text">${weekdayLabel}，${monthLabel}${day}日</h3>
          <p class="text-xs text-morandi-dim mt-0.5">${events.length} 项日程</p>
        </div>
      </div>
      <div class="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
        ${eventsHtml}
      </div>
      <div class="px-3 pb-3 pt-2 border-t border-morandi-border/20">
        <form id="add-event-form" class="flex gap-2">
          <input type="text" id="add-event-input" placeholder="添加日程..." class="flex-1 px-3 py-2 rounded-lg bg-morandi-surface/50 border border-morandi-border/30 text-sm text-morandi-text placeholder-morandi-dim focus:outline-none focus:border-morandi-accent/50 transition-colors duration-200" />
          <button type="submit" class="px-4 py-2 rounded-lg bg-morandi-accent/20 text-morandi-accent text-sm font-medium hover:bg-morandi-accent/30 transition-colors duration-200">添加</button>
        </form>
      </div>
    </div>
  `;
}

export function bindEventListEvents(
  onToggle: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void,
  onDragStartEvent: (eventId: string) => void,
  onAdd: (title: string) => void,
): void {
  // Toggle complete
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', (e: Event) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).getAttribute('data-id');
      if (id) onToggle(id);
    });
  });

  // Edit
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e: Event) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).getAttribute('data-id');
      if (id) onEdit(id);
    });
  });

  // Delete
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e: Event) => {
      e.stopPropagation();
      const id = (btn as HTMLElement).getAttribute('data-id');
      if (id) onDelete(id);
    });
  });

  // Drag start (event → calendar or todo panel)
  document.querySelectorAll('.event-item').forEach(item => {
    item.addEventListener('dragstart', ((e: DragEvent) => {
      const eventId = (item as HTMLElement).getAttribute('data-event-id');
      if (eventId) {
        e.dataTransfer?.setData('application/event', eventId);
        e.dataTransfer!.effectAllowed = 'move';
        onDragStartEvent(eventId);
      }
    }) as EventListener);
    item.addEventListener('dragend', (() => {
      item.classList.remove('opacity-40');
    }) as EventListener);
  });

  // Add event form
  const form = document.getElementById('add-event-form');
  const input = document.getElementById('add-event-input') as HTMLInputElement | null;
  if (form && input) {
    form.addEventListener('submit', (e: Event) => {
      e.preventDefault();
      const title = input.value.trim();
      if (title) {
        onAdd(title);
        input.value = '';
      }
    });
  }
}
