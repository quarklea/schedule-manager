export type ThemeId = 'morandi' | 'moss' | 'mist';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  swatch: string;
}

export const THEMES: ThemeMeta[] = [
  { id: 'morandi', name: '莫兰迪暖棕', swatch: '#c4a990' },
  { id: 'moss', name: '静谧苔绿', swatch: '#a8c3a0' },
  { id: 'mist', name: '海盐雾蓝', swatch: '#9bb8cc' },
];

const THEME_KEY = 'app-theme';

export function getTheme(): ThemeId {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'morandi' || t === 'moss' || t === 'mist') return t;
  } catch {
    /* ignore */
  }
  return 'morandi';
}

export function applyTheme(theme: ThemeId): void {
  document.documentElement.setAttribute('data-theme', theme);
}

export function setTheme(theme: ThemeId): void {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
}

export function initTheme(): void {
  applyTheme(getTheme());
}