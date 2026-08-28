import type { ViewMode } from '../types';
import type { ThemeId } from '../theme';
import { THEMES } from '../theme';

export function renderHeader(
  currentView: ViewMode,
  onCalendarClick: () => void,
  onStatsClick: () => void,
  currentTheme: ThemeId,
): string {
  const calActive = currentView === 'calendar';
  const statsActive = currentView === 'stats';

  const themeSwatches = THEMES.map((t) => {
    const active = t.id === currentTheme;
    return `
      <button
        class="theme-swatch w-5 h-5 rounded-full border-2 transition-all duration-200 ${
          active
            ? 'border-morandi-text scale-110'
            : 'border-transparent opacity-50 hover:opacity-90 hover:scale-105'
        }"
        data-theme="${t.id}"
        title="${t.name}"
        style="background-color: ${t.swatch}"
      ></button>
    `;
  }).join('');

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
      <div class="flex items-center gap-5">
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
        <div class="flex items-center gap-2" title="切换主题">
          <span class="text-xs text-morandi-dim">主题</span>
          <div class="flex gap-1.5">
            ${themeSwatches}
          </div>
        </div>
      </div>
    </header>
  `;
}

export function bindHeaderEvents(
  onCalendarClick: () => void,
  onStatsClick: () => void,
  onThemeChange: (theme: ThemeId) => void,
): void {
  document.getElementById('nav-calendar')?.addEventListener('click', onCalendarClick);
  document.getElementById('nav-stats')?.addEventListener('click', onStatsClick);

  document.querySelectorAll('.theme-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = (btn as HTMLElement).dataset.theme;
      if (theme === 'morandi' || theme === 'moss' || theme === 'mist') {
        onThemeChange(theme);
      }
    });
  });
}