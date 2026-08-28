import type { ViewMode } from '../types';

export function renderHeader(
  currentView: ViewMode,
  onCalendarClick: () => void,
  onStatsClick: () => void,
): string {
  const calActive = currentView === 'calendar';
  const statsActive = currentView === 'stats';

  return `
    <header class="flex items-center justify-between px-6 py-4 border-b border-morandi-border/60">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-morandi-rose/20 flex items-center justify-center">
          <svg class="w-4 h-4 text-morandi-rose" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
          </svg>
        </div>
        <h1 class="text-lg font-semibold text-morandi-text tracking-tight">日程管理</h1>
      </div>
      <nav class="flex gap-1">
        <button id="nav-calendar" class="px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
          calActive
            ? 'bg-morandi-rose/15 text-morandi-rose'
            : 'text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/50'
        }">
          日历
        </button>
        <button id="nav-stats" class="px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
          statsActive
            ? 'bg-morandi-rose/15 text-morandi-rose'
            : 'text-morandi-dim hover:text-morandi-muted hover:bg-morandi-surface/50'
        }">
          统计
        </button>
      </nav>
    </header>
  `;
}

export function bindHeaderEvents(
  onCalendarClick: () => void,
  onStatsClick: () => void,
): void {
  document.getElementById('nav-calendar')?.addEventListener('click', onCalendarClick);
  document.getElementById('nav-stats')?.addEventListener('click', onStatsClick);
}
