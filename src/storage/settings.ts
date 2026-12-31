import { getDB, STORES } from './db';
import { AcademicSettings, ThemeMode } from '../types';
import { DEFAULT_SETTINGS } from '../constants/academic';

const SETTINGS_KEY = 'academic_hub_user_settings';
const THEME_STORAGE_KEY = 'academic_hub_theme';

export async function getSettings(): Promise<AcademicSettings> {
  try {
    const db = await getDB();
    const stored = await new Promise<{ key: string; value: AcademicSettings } | undefined>((resolve, reject) => {
      const transaction = db.transaction(STORES.SETTINGS, 'readonly');
      const store = transaction.objectStore(STORES.SETTINGS);
      const request = store.get(SETTINGS_KEY);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (stored && stored.value) {
      // Merge with default settings to handle any missing fields gracefully
      return { ...DEFAULT_SETTINGS, ...stored.value };
    }
  } catch (err) {
    console.warn('Could not load settings from IndexedDB, falling back to defaults', err);
  }

  // Fallback check theme from localStorage
  let theme: ThemeMode = DEFAULT_SETTINGS.theme;
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode;
    if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
      theme = savedTheme;
    }
  } catch {
    // ignore
  }

  return { ...DEFAULT_SETTINGS, theme };
}

export async function saveSettings(settings: AcademicSettings): Promise<void> {
  // Sync theme to localStorage immediately for fast no-flash loading
  try {
    localStorage.setItem(THEME_STORAGE_KEY, settings.theme);
  } catch {
    // ignore
  }

  applyThemeToDocument(settings.theme);

  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SETTINGS, 'readwrite');
    const store = transaction.objectStore(STORES.SETTINGS);
    const request = store.put({ key: SETTINGS_KEY, value: settings });

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Failed to save settings'));
  });
}

export function applyThemeToDocument(theme: ThemeMode) {
  if (typeof document === 'undefined') return;

  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

  if (isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}
