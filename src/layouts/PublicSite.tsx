/** Layout route of the public pages: theme, saved language, header and footer. Viewable signed out. */
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ThemeRoot } from '../components/layout/ThemeRoot';
import { LanguageSwitch } from '../components/navigation/LanguageSwitch';
import { LazyBoundary } from '../components/ui/LazyBoundary';
import { setLang, type Lang } from '../i18n';
import { loadSettings, saveSettings } from '../state/settings';

/** Detail pages show a back link instead of the menu on phones. */
const backFor = (path: string) =>
  path.startsWith('/exercises/') ? '/exercises' : path.startsWith('/workouts/') ? '/workouts' : path === '/privacy' ? '/' : undefined;

export function PublicSite() {
  const { pathname } = useLocation();
  const [language, setLanguage] = useState<Lang>(() => loadSettings().language);
  setLang(language);
  const change = (next: Lang) => {
    saveSettings({ ...loadSettings(), language: next });
    setLanguage(next);
  };

  return (
    <ThemeRoot>
      <PublicLayout navExtra={<LanguageSwitch value={language} onChange={change} />} back={backFor(pathname)} themeSwitch={pathname !== '/'}>
        <LazyBoundary resetKey={pathname}>
          {/* remounting is how the page picks up a new language */}
          <div key={language} className="animate-fade">
            <Outlet />
          </div>
        </LazyBoundary>
      </PublicLayout>
    </ThemeRoot>
  );
}
