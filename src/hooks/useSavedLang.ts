/** The saved app language as component state, with a setter that stores the new choice. */
import { useState } from 'react';
import { setLang, type Lang } from '../i18n';
import { loadSettings, saveSettings } from '../state/settings';

export function useSavedLang(): [Lang, (lang: Lang) => void] {
  const [language, setLanguage] = useState<Lang>(() => loadSettings().language);
  // set during render, so this render's t() calls already use it
  setLang(language);
  const change = (next: Lang) => {
    saveSettings({ ...loadSettings(), language: next });
    setLanguage(next);
  };
  return [language, change];
}
