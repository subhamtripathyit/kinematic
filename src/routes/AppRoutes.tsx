/** The route table. Public pages arrive in Phase 3; until then "/" leads into the app. */
import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { FocusLayout, ShellLayout } from '../layouts/ShellLayout';
import { PickerPage, SetupPage } from '../pages/app/ExercisePages';
import { BodyPage, HistoryPage } from '../pages/app/ProgressPages';
import { EditRoutinePage, NewRoutinePage, RoutinesPage } from '../pages/app/RoutinePages';
import { SettingsPage } from '../pages/app/SettingsPage';
import { LivePage, SummaryPage } from '../pages/app/WorkoutPages';
import { NotFound, PublicNotFound } from '../pages/NotFoundPage';
import { AppStateProvider } from './AppState';
import { LoginRoute, RequireAuth } from './guards';
import { LIVE_PATH } from './leaving';

/** New screens start at the top; Back and Forward keep the browser's own position. */
function ScrollToTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0);
  }, [pathname, type]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/app" replace />} />
        <Route path="/login" element={<LoginRoute />} />

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppStateProvider />
            </RequireAuth>
          }
        >
          <Route element={<ShellLayout legacy />}>
            {/* /app becomes the dashboard in Phase 5 */}
            <Route index element={<PickerPage />} />
            <Route path="exercises" element={<PickerPage />} />
            <Route path="exercises/:exerciseId" element={<SetupPage />} />
            <Route path="workout/setup/:exerciseId" element={<SetupPage />} />
            <Route path="workout/summary" element={<SummaryPage />} />
            <Route path="routines" element={<RoutinesPage />} />
            <Route path="routines/create" element={<NewRoutinePage />} />
            <Route path="routines/:routineId" element={<EditRoutinePage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="body" element={<BodyPage />} />
          </Route>
          <Route element={<ShellLayout title="Settings" />}>
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route element={<ShellLayout />}>
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route element={<FocusLayout />}>
            <Route path="workout/live" element={<LivePage />} />
            {/* rest is a state inside the live screen, so the camera keeps running */}
            <Route path="workout/rest" element={<Navigate to={LIVE_PATH} replace />} />
          </Route>
        </Route>

        <Route path="*" element={<PublicNotFound />} />
      </Routes>
    </>
  );
}
