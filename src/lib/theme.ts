export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'score-theme';

export function getInitialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // localStorage غير متاح — الوضع الفاتح هو الافتراضي
  }
  return 'dark';
}

export function applyTheme(_theme: Theme): void {
  // الموقع بقى ثيم داكن واحد — الحالة محفوظة داكنة دايمًا
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
  } catch {
    // تجاهل أخطاء التخزين
  }
  document.documentElement.classList.add('dark');
  document.documentElement.style.colorScheme = 'dark';
}
