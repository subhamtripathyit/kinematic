/** Minimal settings: the controls the header and sidebar cannot fit on phones. Phase 7 completes it. */
import { useAuth } from '../../cloud/AuthGate';
import { LanguageSwitch } from '../../components/navigation/LanguageSwitch';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ThemeSwitch } from '../../components/ui/ThemeSwitch';
import { t } from '../../i18n';
import { useAppState } from '../../routes/AppState';

export function SettingsPage() {
  const { settings, updateSettings } = useAppState();
  const { user, signOut } = useAuth();
  return (
    <div className="max-w-2xl space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">{t('Language')}</h2>
        <LanguageSwitch value={settings.language} onChange={(language) => updateSettings({ language })} />
      </Card>
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">{t('Appearance')}</h2>
        <ThemeSwitch />
      </Card>
      {user && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-bold">{t('Account')}</h2>
            <p className="break-all text-sm text-dim">{user.email}</p>
          </div>
          <Button variant="secondary" onClick={signOut}>
            {t('Log out')}
          </Button>
        </Card>
      )}
    </div>
  );
}
