export type ColorThemeId = 'navy' | 'maroon' | 'sky' | 'forest' | 'plum';

export interface ColorThemeOption {
  id: ColorThemeId;
  name: string;
  subtitle: string;
  primaryHex: string;
  accentHex: string;
  canvasHex: string;
}

export const COLOR_THEMES: ColorThemeOption[] = [
  {
    id: 'navy',
    name: 'Royal Navy & Gold',
    subtitle: 'Classic London Kids style',
    primaryHex: '#16304F',
    accentHex: '#FFB703',
    canvasHex: '#FFFBF2',
  },
  {
    id: 'maroon',
    name: 'Heritage Maroon & Gold',
    subtitle: 'Traditional Indian school feel',
    primaryHex: '#5B1B2E',
    accentHex: '#DDA02D',
    canvasHex: '#FDF8F0',
  },
  {
    id: 'sky',
    name: 'Sky & Sunshine',
    subtitle: 'Bright & cheerful preschool',
    primaryHex: '#0E4D7B',
    accentHex: '#FFC107',
    canvasHex: '#F4FBFF',
  },
  {
    id: 'forest',
    name: 'Forest & Ivory',
    subtitle: 'Calm nature-inspired campus',
    primaryHex: '#1A4331',
    accentHex: '#EAB308',
    canvasHex: '#FAF9F2',
  },
  {
    id: 'plum',
    name: 'Royal Plum & Coral',
    subtitle: 'Warm creative pastel look',
    primaryHex: '#422057',
    accentHex: '#F472B6',
    canvasHex: '#FCF7FA',
  },
];

export const COLOR_THEME_STORAGE_KEY = 'lk_color_theme';
export const DARK_MODE_STORAGE_KEY = 'lk_theme';

export function isValidColorTheme(value: string | null): value is ColorThemeId {
  return COLOR_THEMES.some((t) => t.id === value);
}

export function readStoredColorTheme(): ColorThemeId {
  try {
    const saved = window.localStorage.getItem(COLOR_THEME_STORAGE_KEY);
    return isValidColorTheme(saved) ? saved : 'navy';
  } catch {
    return 'navy';
  }
}

export function readStoredDarkMode(): boolean {
  try {
    return window.localStorage.getItem(DARK_MODE_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

export function applyColorTheme(theme: ColorThemeId): void {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    window.localStorage.setItem(COLOR_THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function applyDarkMode(isDark: boolean): void {
  document.documentElement.classList.toggle('dark', isDark);
  try {
    window.localStorage.setItem(DARK_MODE_STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch {
    // Ignore storage errors
  }
}
