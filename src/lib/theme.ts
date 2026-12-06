export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'score-theme';

export function getInitialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // localStorage غير متاح — الوضع الفاتح هو الافتراضي
  }
  return 'light';
}

export function applyTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // تجاهل أخطاء التخزين
  }
  document.documentElement.classList.toggle('dark', theme === 'dark');
}
