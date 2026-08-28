import { getWeekdayLabels, getMonthName, formatDateStr, getDaysInMonth, getFirstDayOfWeek } from '../utils';
import { getEventCountByDate, getEventsByDate } from '../storage';
import type { ScheduleEvent } from '../types';

export function renderCalendar(year: number, month: number, selectedDate: string): string {
  const now = new Date();
  const todayStr = formatDateStr(now.getFullYear(), now.getMonth(), now.getDate());
  const weekdays = getWeekdayLabels();

  // Build a continuous view: prev month tail + current month + next month head
  const prevYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;
  const nextYear = month === 11 ? year + 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;

  const prevDaysInMonth = getDaysInMonth(prevYear, prevMonth);
  const daysInMonth = getDaysInMonth(year, month);
  const nextDaysInMonth = getDaysInMonth(nextYear, nextMonth);

  const eventCounts = getEventCountByDate(year, month);
  const prevEventCounts = getEventCountByDate(prevYear, prevMonth);
  const nextEventCounts = getEventCountByDate(nextYear, nextMonth);

  // Weekday header
  const weekdayHeader = weekdays
    .map((d, i) => {
      const colBg = i % 2 === 1 ? 'bg-white/[0.02]' : '';
      return `<div class="text-center text-xs font-medium text-morandi-dim py-2 ${colBg}">${d}</div>`;
    })
    .join('');

  // Build all cells as one continuous grid
  let cells = '';
  let colIndex = 0;

  // Previous month trailing days
  const firstDay = getFirstDayOfWeek(year, month);
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = prevDaysInMonth - i;
    const dateStr = formatDateStr(prevYear, prevMonth, day);
    const count = prevEventCounts.get(dateStr) ?? 0;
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

  // Next month leading days (fill to complete last row)
  const totalCells = firstDay - 1 + daysInMonth;
  const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let day = 1; day <= remaining; day++) {
    const dateStr = formatDateStr(nextYear, nextMonth, day);
    const count = nextEventCounts.get(dateStr) ?? 0;
    cells += buildDayCell(day, dateStr, true, count, false, false, colIndex % 7);
    colIndex++;
  }

  // Month label
  const monthLabel = String(month + 1).padStart(2, '0');

  return `
    <div class="flex flex-col h-full min-w-0 bg-[#1a1816]">
      <div id="cal-header" class="flex items-center justify-between px-5 py-3 border-b border-morandi-border/30">
        <div class="w-9"></div>
        <div class="text-center">
          <h2 id="current-month" class="text-xl font-bold text-morandi-text tracking-tight">${year}/${String(month + 1).padStart(2, '0')}</h2>
          <span class="text-xs text-morandi-dim">跨月视图</span>
        </div>
        <div class="w-9"></div>
      </div>
      <div id="calendar-container" class="flex-1 overflow-y-auto custom-scrollbar">
        <div class="grid grid-cols-7 border-b border-morandi-border/30 px-1">
          ${weekdayHeader}
        </div>
        <div class="grid grid-cols-7 auto-rows-fr px-1">
          ${cells}
        </div>
        <div class="flex items-center px-5 py-3">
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
): string {
  const colBg = colIndex % 2 === 1 ? 'bg-white/[0.02]' : '';
  const dimClass = isOtherMonth ? 'text-morandi-dim/40' : '';
  const todayClass = isToday ? 'text-morandi-rose font-bold' : '';
  const selectedClass = isSelected ? 'bg-morandi-rose/20 ring-1 ring-morandi-rose/40' : '';

  const dots = Array.from({ length: Math.min(eventCount, 25) }, () =>
    `<span class="w-1.5 h-1.5 rounded-full bg-morandi-rose inline-block"></span>`
  ).join('');

  return `
    <div class="cal-day-cell relative flex flex-col items-center justify-center min-h-[52px] cursor-pointer transition-colors duration-200 hover:bg-white/[0.04] ${colBg} ${selectedClass}"
         data-date="${dateStr}" draggable="false">
      <span class="absolute top-1 left-1.5 text-sm ${dimClass} ${todayClass}">${day}</span>
      ${eventCount > 0 ? `<div class="flex flex-wrap justify-center gap-1 w-12 mt-auto mb-1">${dots}</div>` : ''}
    </div>
  `;
}

export function bindCalendarEvents(
  onDayClick: (dateStr: string) => void,
  onPrevMonth: () => void,
  onNextMonth: () => void,
  onDropTodo: (dateStr: string, todoId: string) => void,
  onDropEvent: (dateStr: string, eventId: string) => void,
): void {
  // Day cell clicks
  document.querySelectorAll('.cal-day-cell').forEach(cell => {
    const el = cell as HTMLElement;
    el.addEventListener('click', (e: MouseEvent) => {
      const dateStr = (e.currentTarget as HTMLElement).dataset.date;
      if (dateStr) onDayClick(dateStr);
    });

    // Drag over (for todo drops)
    el.addEventListener('dragover', (e: DragEvent) => {
      const types = e.dataTransfer?.types ?? [];
      if (types.includes('text/plain') || types.includes('application/event')) {
        e.preventDefault();
        el.classList.add('ring-2', 'ring-morandi-rose/50');
      }
    });

    el.addEventListener('dragleave', () => {
      el.classList.remove('ring-2', 'ring-morandi-rose/50');
    });

    // Drop
    el.addEventListener('drop', (e: DragEvent) => {
      e.preventDefault();
      el.classList.remove('ring-2', 'ring-morandi-rose/50');
      const dateStr = (e.currentTarget as HTMLElement).dataset.date;
      if (!dateStr) return;

      const todoId = e.dataTransfer?.getData('text/plain');
      const eventId = e.dataTransfer?.getData('application/event');
      if (todoId) onDropTodo(dateStr, todoId);
      else if (eventId) onDropEvent(dateStr, eventId);
    });
  });

  // Wheel on calendar container to switch months
  const container = document.getElementById('calendar-container');
  if (container) {
    container.addEventListener('wheel', (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 0) onNextMonth();
      else onPrevMonth();
    }, { passive: false });
  }
}

export function renderEventList(
  dateStr: string,
  selectedDate: string,
  onAdd: (title: string) => void,
  onToggle: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void,
  onDragStartEvent: (e: DragEvent, id: string) => void,
): string {
  const events = getEventsByDate(dateStr);
  events.sort((a: ScheduleEvent, b: ScheduleEvent) => (a.time || '').localeCompare(b.time || ''));

  const date = new Date(dateStr + 'T00:00:00');
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  const dateLabel = `${weekdays[date.getDay()]}，${months[date.getMonth()]}${date.getDate()}日`;

  const eventCards = events.length === 0
    ? '<div class="text-center text-morandi-dim py-10 text-sm">暂无日程</div>'
    : events.map(ev => {
        const doneClass = ev.completed ? 'line-through text-morandi-dim' : 'text-morandi-text';
        return `
          <div class="event-card flex items-center gap-3 p-3 rounded-xl bg-morandi-surface/50 border border-morandi-border/20 group transition-all duration-200 hover:border-morandi-rose/30 cursor-grab active:cursor-grabbing"
               draggable="true" data-event-id="${ev.id}">
            <button class="toggle-btn w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 ${ev.completed ? 'bg-morandi-success border-morandi-success' : 'border-morandi-border hover:border-morandi-rose'}" data-id="${ev.id}">
              ${ev.completed ? '<svg class="w-3 h-3 text-[#1a1816]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>' : ''}
            </button>
            <span class="flex-1 text-sm ${doneClass}">${ev.title}</span>
            <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button class="edit-btn p-1.5 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-white/5 transition-colors" data-id="${ev.id}">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
              </button>
              <button class="delete-btn p-1.5 rounded-lg text-morandi-dim hover:text-morandi-delete hover:bg-white/5 transition-colors" data-id="${ev.id}">
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </div>
        `;
      }).join('');

  return `
    <div class="flex flex-col h-full min-w-0 bg-morandi-bg">
      <div class="flex items-center justify-between px-5 py-3 border-b border-morandi-border/30">
        <div>
          <h3 class="text-sm font-semibold text-morandi-text">${dateLabel}</h3>
          <p class="text-xs text-morandi-dim mt-0.5">${events.length} 项日程</p>
        </div>
      </div>
      <div id="event-list" class="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
        ${eventCards}
      </div>
      <div class="p-3 border-t border-morandi-border/20">
        <form id="event-add-form" class="flex gap-2">
          <input type="text" id="event-title-input" placeholder="输入日程标题..."
                 class="flex-1 bg-morandi-surface/50 border border-morandi-border/30 rounded-xl px-3.5 py-2.5 text-sm text-morandi-text placeholder-morandi-dim/60 focus:outline-none focus:border-morandi-rose/50 transition-colors" />
          <button type="submit" class="px-4 py-2.5 bg-morandi-rose/20 text-morandi-rose rounded-xl text-sm font-medium hover:bg-morandi-rose/30 transition-colors flex-shrink-0">添加</button>
        </form>
      </div>
    </div>
  `;
}

export function bindEventListEvents(
  onAdd: (title: string) => void,
  onToggle: (id: string) => void,
  onEdit: (id: string) => void,
  onDelete: (id: string) => void,
  onDragStartEvent: (e: DragEvent, id: string) => void,
): void {
  const form = document.getElementById('event-add-form') as HTMLFormElement | null;
  const input = document.getElementById('event-title-input') as HTMLInputElement | null;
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

  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.id;
      if (id) onToggle(id);
    });
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.id;
      if (id) onEdit(id);
    });
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLElement).dataset.id;
      if (id) onDelete(id);
    });
  });

  // Drag start for schedule events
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
