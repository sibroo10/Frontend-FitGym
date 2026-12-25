export const THEME_KEY = 'fitgym_theme';

export function getStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return 'dark';
}

export function applyTheme(theme) {
  const valid = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', valid);
  document.documentElement.setAttribute('data-bs-theme', valid);
  try {
    window.localStorage.setItem(THEME_KEY, valid);
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return valid;
}
