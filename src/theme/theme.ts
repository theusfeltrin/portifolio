export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';
const BROWSER_BAR_COLOR: Record<Theme, string> = {
  dark: '#16181d',
  light: '#f6f7f9',
};

/** Tema aplicado agora (o script do `index.html` define antes do React). */
export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
}

export function systemTheme(): Theme {
  return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', BROWSER_BAR_COLOR[theme]);
}

/** Troca o tema e lembra a escolha do visitante. */
export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // sem storage a escolha vale só para esta visita
  }
  applyTheme(theme);
}
