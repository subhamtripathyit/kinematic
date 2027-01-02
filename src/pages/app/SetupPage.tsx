/** Route for setting up a workout. The screen keeps its old look until Phase 6. */
import { useNavigate, useParams } from 'react-router-dom';
import { EXERCISES } from '../../engine/exercises';
import { useAppState } from '../../routes/AppState';
import { SetupScreen } from '../../ui/screens/SetupScreen';
import { NotFound } from '../NotFoundPage';

const voiceSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function SetupPage() {
  const app = useAppState();
  const navigate = useNavigate();
  const { exerciseId = '' } = useParams();
  if (!EXERCISES.some((e) => e.id === exerciseId)) return <NotFound />;
  const { settings, updateSettings } = app;
  return (
    <SetupScreen
      key={exerciseId}
      exerciseId={exerciseId}
      initialPlan={app.planFor(exerciseId)}
      voiceEnabled={settings.voiceEnabled}
      voiceSupported={voiceSupported}
      onToggleVoice={app.toggleVoice}
      camera={settings.camera}
      onCameraChange={(camera) => updateSettings({ camera })}
      startMode={settings.startMode}
      countdownSec={settings.countdownSec}
      onStartModeChange={(startMode, countdownSec) => updateSettings({ startMode, countdownSec })}
      record={app.record}
      onRecordChange={app.setRecord}
      recordSound={app.recordSound}
      onRecordSoundChange={app.setRecordSound}
      onBack={() => navigate(`/app/exercises/${exerciseId}`)}
      onStart={(plan) => app.startWorkout(exerciseId, plan)}
    />
  );
}
