/** Remembers the dark/light choice for the redesigned UI and keeps every component in step. */
import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

export const THEME_KEY = 'kinematic.theme.v1';

const listeners = new Set<() => void>();
/** Used when storage is blocked (private mode), so the switch still works for this visit. */
let fallback: Theme = 'dark';

export function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // storage unavailable
  }
  return fallback;
}

export function setTheme(theme: Theme): void {
  fallback = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage unavailable
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener('storage', notify); // changed in another tab
  return () => {
    listeners.delete(notify);
    window.removeEventListener('storage', notify);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, (): Theme => 'dark');
  return { theme, setTheme, toggleTheme: () => setTheme(theme === 'dark' ? 'light' : 'dark') };
}
