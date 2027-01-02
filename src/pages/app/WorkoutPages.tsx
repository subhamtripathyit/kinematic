/** Routes for the live workout and its summary. Both need in-memory state, so a refresh redirects. */
import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { saveSession } from '../../state/history';
import { useAppState } from '../../routes/AppState';
import { RecordingDownload } from '../../ui/components/RecordingDownload';
import { RoutineRunner } from '../../ui/screens/RoutineRunner';
import { RoutineSummaryScreen } from '../../ui/screens/RoutineSummaryScreen';
import { SummaryScreen } from '../../ui/screens/SummaryScreen';
import { WorkoutScreen } from '../../ui/screens/WorkoutScreen';

const voiceSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function LivePage() {
  const app = useAppState();
  const navigate = useNavigate();
  const { active, settings, updateSettings } = app;

  // Ask before a refresh or tab close throws the running workout away.
  useEffect(() => {
    if (!active) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);

  if (!active) return <Navigate to="/app/exercises" replace />;

  if (active.kind === 'exercise') {
    return (
      <WorkoutScreen
        key={active.exerciseId}
        exerciseId={active.exerciseId}
        plan={active.plan}
        camera={settings.camera}
        startMode={settings.startMode}
        countdownSec={settings.countdownSec}
        previousBest={active.previousBest}
        record={app.record}
        recordSound={app.recordSound}
        voiceEnabled={settings.voiceEnabled}
        voiceSupported={voiceSupported}
        onToggleVoice={app.toggleVoice}
        onBack={() => navigate(-1)}
        onFinish={app.finishWorkout}
      />
    );
  }

  return (
    <RoutineRunner
      key={active.routine.id}
      routine={active.routine}
      voiceEnabled={settings.voiceEnabled}
      voiceSupported={voiceSupported}
      onToggleVoice={app.toggleVoice}
      camera={settings.camera}
      onCameraChange={(camera) => updateSettings({ camera })}
      startMode={settings.startMode}
      countdownSec={settings.countdownSec}
      onStartModeChange={(startMode, countdownSec) => updateSettings({ startMode, countdownSec })}
      level={settings.routineLevel ?? 3}
      record={app.record}
      onRecordChange={app.setRecord}
      recordSound={app.recordSound}
      onRecordSoundChange={app.setRecordSound}
      onExerciseDone={(summary) => saveSession(summary)}
      onFinish={app.finishRoutine}
    />
  );
}

export function SummaryPage() {
  const { result } = useAppState();
  const navigate = useNavigate();
  // after a refresh the saved workout is in History
  if (!result) return <Navigate to="/app/history" replace />;
  const onHistory = () => navigate('/app/history');

  return (
    <>
      {result.recorded && <RecordingDownload />}
      {result.kind === 'exercise' ? (
        <SummaryScreen
          summary={result.summary}
          saved={result.saved}
          previousBest={result.previousBest}
          newBadges={result.newBadges}
          streak={result.streak}
          onAgain={() => navigate(`/app/workout/setup/${result.summary.exerciseId}`)}
          onPickAnother={() => navigate('/app/exercises')}
          onHistory={onHistory}
        />
      ) : (
        <RoutineSummaryScreen
          routineName={result.routine.name}
          totalExercises={result.routine.steps.length}
          results={result.results}
          completed={result.completed}
          newBadges={result.newBadges}
          streak={result.streak}
          onDone={() => navigate('/app/routines')}
          onHistory={onHistory}
        />
      )}
    </>
  );
}
