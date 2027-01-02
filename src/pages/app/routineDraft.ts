/** Turns a routine into an unsaved copy for the builder. Used by the app and the public workout page. */
import { t } from '../../i18n';
import type { Routine } from '../../state/routines';

export const routineDraft = (routine: Routine): Routine => ({
  ...routine,
  id: '',
  builtIn: undefined,
  name: `${t(routine.name)} ${routine.builtIn ? t('(my version)') : t('(copy)')}`.slice(0, 40),
});
