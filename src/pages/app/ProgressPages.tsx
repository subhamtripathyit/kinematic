/** Routes for workout history and body tracking. */
import { useNavigate } from 'react-router-dom';
import { useAppState } from '../../routes/AppState';
import { BodyScreen } from '../../ui/body/BodyScreen';
import { HistoryScreen } from '../../ui/screens/HistoryScreen';

export function HistoryPage() {
  const { settings, updateSettings, reloadRoutines } = useAppState();
  const navigate = useNavigate();
  return (
    <HistoryScreen
      onStart={() => navigate('/app/exercises')}
      onImported={reloadRoutines}
      weeklyGoal={settings.weeklyGoal}
      onWeeklyGoalChange={(weeklyGoal) => updateSettings({ weeklyGoal })}
    />
  );
}

export function BodyPage() {
  useAppState(); // redraw when the language changes
  return <BodyScreen />;
}
