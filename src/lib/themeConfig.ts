export type ThemeMode = 'light' | 'gray' | 'oled';

export const THEME_OPTIONS: Array<{ id: ThemeMode; label: string }> = [
  { id: 'light', label: 'Светлая' },
  { id: 'gray', label: 'Серая' },
  { id: 'oled', label: 'OLED' },
];

export const DEFAULT_THEME: ThemeMode = 'gray';
export const DEFAULT_FONT_SCALE = 100;
export const MIN_FONT_SCALE = 80;
export const MAX_FONT_SCALE = 140;

const THEME_STORAGE_KEY = 'gd_porter_theme_v1';
const SCALE_STORAGE_KEY = 'gd_porter_font_scale_v1';

export function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'gray' || raw === 'oled') return raw;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_THEME;
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

export function loadFontScale(): number {
  try {
    const raw = Number(window.localStorage.getItem(SCALE_STORAGE_KEY));
    if (Number.isFinite(raw) && raw >= MIN_FONT_SCALE && raw <= MAX_FONT_SCALE) {
      return Math.round(raw);
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FONT_SCALE;
}

export function saveFontScale(scale: number): void {
  try {
    window.localStorage.setItem(SCALE_STORAGE_KEY, String(Math.round(scale)));
  } catch {
    // ignore storage errors
  }
}

export function applyVisualPreferences(theme: ThemeMode, fontScale: number): void {
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.setProperty('--font-scale', String(fontScale / 100));
}
