import { getEvents } from '../storage';

export function renderStats(): string {
  const events = getEvents();
  const total = events.length;
  const completed = events.filter((e) => e.completed).length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Weekly trend (last 7 days)
  const weekData = getLast7DaysData();
  // Monthly trend (last 4 weeks)
  const monthData = getLast4WeeksData();

  return `
    <div class="flex-1 overflow-y-auto custom-scrollbar">
      <div class="max-w-3xl mx-auto p-6 space-y-6">
        <div class="flex items-center gap-3 mb-2">
          <button id="back-to-calendar" class="p-2 rounded-lg text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/60 transition-colors duration-200">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <h2 class="text-xl font-bold text-morandi-text">数据统计</h2>
        </div>

        <!-- Summary Cards -->
        <div class="grid grid-cols-3 gap-4">
          <div class="p-5 rounded-xl bg-morandi-surface/40 border border-morandi-border/50">
            <p class="text-xs font-medium text-morandi-dim uppercase tracking-wider">总事项</p>
            <p class="text-3xl font-bold text-morandi-text mt-2 font-mono">${total}</p>
          </div>
          <div class="p-5 rounded-xl bg-morandi-surface/40 border border-morandi-border/50">
            <p class="text-xs font-medium text-morandi-dim uppercase tracking-wider">已完成</p>
            <p class="text-3xl font-bold text-morandi-sage mt-2 font-mono">${completed}</p>
          </div>
          <div class="p-5 rounded-xl bg-morandi-surface/40 border border-morandi-border/50">
            <p class="text-xs font-medium text-morandi-dim uppercase tracking-wider">完成率</p>
            <p class="text-3xl font-bold text-morandi-rose mt-2 font-mono">${rate}<span class="text-lg">%</span></p>
          </div>
        </div>

        <!-- Completion Ring -->
        <div class="flex items-center justify-center p-6 rounded-xl bg-morandi-surface/20 border border-morandi-border/40">
          <div class="relative">
            <svg class="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" style="stroke: rgb(var(--c-border))" stroke-width="10"/>
              <circle cx="60" cy="60" r="50" fill="none" style="stroke: rgb(var(--c-accent))" stroke-width="10"
                stroke-dasharray="${Math.PI * 100}" stroke-dashoffset="${Math.PI * 100 * (1 - rate / 100)}"
                stroke-linecap="round" class="transition-all duration-700"/>
            </svg>
            <div class="absolute inset-0 flex items-center justify-center">
              <span class="text-2xl font-bold text-morandi-text font-mono">${rate}%</span>
            </div>
          </div>
        </div>

        <!-- Weekly Trend -->
        <div class="p-5 rounded-xl bg-morandi-surface/20 border border-morandi-border/40">
          <h3 class="text-sm font-semibold text-morandi-muted mb-4">本周趋势</h3>
          <div class="flex items-end gap-2 h-36">
            ${weekData
              .map(
                (d) => `
              <div class="flex-1 flex flex-col items-center gap-1.5">
                <div class="w-full flex flex-col justify-end" style="height: 100px;">
                  <div class="w-full rounded-t-md bg-morandi-rose/70 transition-all duration-300" style="height: ${d.total > 0 ? Math.max((d.completed / d.total) * 100, 8) : 4}px;" title="${d.completed}/${d.total} 已完成"></div>
                </div>
                <span class="text-xs text-morandi-dim">${d.label}</span>
              </div>`,
              )
              .join('')}
          </div>
        </div>

        <!-- Monthly Trend -->
        <div class="p-5 rounded-xl bg-morandi-surface/20 border border-morandi-border/40">
          <h3 class="text-sm font-semibold text-morandi-muted mb-4">月度趋势</h3>
          <div class="flex items-end gap-3 h-36">
            ${monthData
              .map(
                (d) => `
              <div class="flex-1 flex flex-col items-center gap-1.5">
                <div class="w-full flex flex-col justify-end" style="height: 100px;">
                  <div class="w-full rounded-t-md bg-morandi-sage/60 transition-all duration-300" style="height: ${d.total > 0 ? Math.max((d.completed / d.total) * 100, 8) : 4}px;" title="${d.completed}/${d.total} 已完成"></div>
                </div>
                <span class="text-xs text-morandi-dim">${d.label}</span>
              </div>`,
              )
              .join('')}
          </div>
        </div>

        <div class="h-4"></div>
      </div>
    </div>
  `;
}

interface DayData {
  label: string;
  total: number;
  completed: number;
}

function getLast7DaysData(): DayData[] {
  const data: DayData[] = [];
  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
  const events = getEvents();

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = toDateStr(date);
    const dayEvents = events.filter((e) => e.date === dateStr);
    data.push({
      label: dayNames[date.getDay()],
      total: dayEvents.length,
      completed: dayEvents.filter((e) => e.completed).length,
    });
  }
  return data;
}

function getLast4WeeksData(): DayData[] {
  const data: DayData[] = [];
  const events = getEvents();

  for (let w = 3; w >= 0; w--) {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - w * 7);
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 6);

    let total = 0;
    let completed = 0;
    for (let d = 0; d < 7; d++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + d);
      const dateStr = toDateStr(date);
      const dayEvents = events.filter((e) => e.date === dateStr);
      total += dayEvents.length;
      completed += dayEvents.filter((e) => e.completed).length;
    }

    const startLabel = `${startDate.getMonth() + 1}/${startDate.getDate()}`;
    data.push({ label: startLabel, total, completed });
  }
  return data;
}

function toDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function bindStatsEvents(onBack: () => void): void {
  document.getElementById('back-to-calendar')?.addEventListener('click', onBack);
}
