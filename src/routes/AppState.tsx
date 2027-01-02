/** State shared by the signed-in routes: settings, routines, and the workout in progress (memory only). */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { exerciseKind, getExercise } from '../engine/exercises';
import { sessionRecorder } from '../engine/recorder';
import { setLang } from '../i18n';
import { computeBadges, newlyEarned, type Badge } from '../state/badges';
import { bestSetValue, loadHistory, saveSession } from '../state/history';
import { currentStreak } from '../state/progress';
import { loadCustomRoutines, saveCustomRoutines, type Routine } from '../state/routines';
import { buildSummary, hasProgress, type SessionSummary } from '../state/session';
import { loadSettings, saveSettings, type Settings } from '../state/settings';
import { defaultPlan, type SetResult, type WorkoutPlan } from '../state/workoutSession';
import { LIVE_PATH, SUMMARY_PATH, whatToDrop } from './leaving';

export type ActiveWorkout =
  | { kind: 'exercise'; exerciseId: string; plan: WorkoutPlan; previousBest: number }
  | { kind: 'routine'; routine: Routine; badgesBefore: Badge[] };

export type WorkoutResult = { recorded: boolean; newBadges: Badge[]; streak: number } & (
  | { kind: 'exercise'; summary: SessionSummary; saved: boolean; previousBest: number }
  | { kind: 'routine'; routine: Routine; results: SessionSummary[]; completed: boolean }
);

function useAppStateValue() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [customRoutines, setCustomRoutines] = useState<Routine[]>(() => loadCustomRoutines());
  // "Record this session": asked before each workout, off by default
  const [record, setRecord] = useState(false);
  const [recordSound, setRecordSound] = useState(false);
  const [active, setActive] = useState<ActiveWorkout | null>(null);
  const [result, setResult] = useState<WorkoutResult | null>(null);
  // every t('...') call below reads the language set here
  setLang(settings.language);

  const previousPath = useRef(pathname);
  useEffect(() => {
    const drop = whatToDrop(previousPath.current, pathname);
    previousPath.current = pathname;
    if (drop.workout) setActive(null);
    if (drop.recording) sessionRecorder.discard();
    if (drop.downloadOffer) setResult((r) => (r?.recorded ? { ...r, recorded: false } : r));
  }, [pathname]);

  const updateSettings = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  };

  const planFor = (exerciseId: string): WorkoutPlan => ({
    ...defaultPlan(exerciseKind(getExercise(exerciseId))),
    ...settings.plans[exerciseId],
  });

  const storeRoutines = (list: Routine[]) => {
    setCustomRoutines(list);
    saveCustomRoutines(list);
  };

  const saveRoutine = (routine: Routine) => {
    const exists = customRoutines.some((r) => r.id === routine.id);
    storeRoutines(exists ? customRoutines.map((r) => (r.id === routine.id ? routine : r)) : [...customRoutines, routine]);
  };

  const startWorkout = (exerciseId: string, plan: WorkoutPlan) => {
    updateSettings({ plans: { ...settings.plans, [exerciseId]: plan } });
    setActive({ kind: 'exercise', exerciseId, plan, previousBest: bestSetValue(loadHistory(), exerciseId) });
    navigate(LIVE_PATH);
  };

  const startRoutine = (routine: Routine) => {
    setActive({ kind: 'routine', routine, badgesBefore: computeBadges(loadHistory()) });
    navigate(LIVE_PATH);
  };

  // The finished workout is replaced in the browser history, so Back from the summary skips it.
  const showResult = (next: WorkoutResult) => {
    setResult(next);
    navigate(SUMMARY_PATH, { replace: true });
  };

  const finishWorkout = (sets: SetResult[], startedAt: number) => {
    if (active?.kind !== 'exercise') return;
    const { exerciseId, plan, previousBest } = active;
    const def = getExercise(exerciseId);
    const summary = buildSummary({ id: def.id, name: def.name, kind: exerciseKind(def) }, plan, startedAt, sets);
    const badgesBefore = computeBadges(loadHistory());
    const saved = hasProgress(summary.totals) ? saveSession(summary) : false;
    const after = loadHistory();
    showResult({
      kind: 'exercise',
      summary,
      saved,
      previousBest,
      recorded: record,
      newBadges: newlyEarned(badgesBefore, computeBadges(after)),
      streak: currentStreak(after),
    });
  };

  const finishRoutine = (results: SessionSummary[], completed: boolean) => {
    if (active?.kind !== 'routine') return;
    const after = loadHistory();
    showResult({
      kind: 'routine',
      routine: active.routine,
      results,
      completed,
      recorded: record,
      newBadges: newlyEarned(active.badgesBefore, computeBadges(after)),
      streak: currentStreak(after),
    });
  };

  return {
    settings,
    updateSettings,
    toggleVoice: () => updateSettings({ voiceEnabled: !settings.voiceEnabled }),
    planFor,
    customRoutines,
    storeRoutines,
    saveRoutine,
    reloadRoutines: () => setCustomRoutines(loadCustomRoutines()),
    record,
    setRecord,
    recordSound,
    setRecordSound,
    active,
    result,
    startWorkout,
    startRoutine,
    finishWorkout,
    finishRoutine,
  };
}

const AppStateContext = createContext<ReturnType<typeof useAppStateValue> | null>(null);

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useAppState needs AppStateProvider');
  return value;
}

/** Route element around everything under /app. Pages read useAppState(), so a language change redraws them. */
export function AppStateProvider() {
  const value = useAppStateValue();
  return (
    <AppStateContext.Provider value={value}>
      <Outlet />
    </AppStateContext.Provider>
  );
}
