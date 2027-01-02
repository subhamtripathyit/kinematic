/** The route table. Each page is loaded on demand, so public pages never pull in the pose model code. */
import { lazy, useEffect, type ComponentType } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { AccountSite } from '../layouts/AccountSite';
import { OnboardingLayout } from '../layouts/OnboardingLayout';
import { PublicSite } from '../layouts/PublicSite';
import { FocusLayout, ShellLayout } from '../layouts/ShellLayout';
import { NotFound, PublicNotFound } from '../pages/NotFoundPage';
import { AppStateProvider } from './AppState';
import { GuestsOnly, LoginRoute, RequireAuth } from './guards';
import { LIVE_PATH } from './leaving';

/** lazy() for a module that exports its pages by name. */
const page = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  lazy(() => load().then((module) => ({ default: module[name] })));

const LandingPage = lazy(() => import('../pages/public/LandingPage'));
const ExercisesPage = lazy(() => import('../pages/public/ExercisesPage'));
const ExerciseDetailPage = lazy(() => import('../pages/public/ExerciseDetailPage'));
const WorkoutsPage = lazy(() => import('../pages/public/WorkoutsPage'));
const WorkoutDetailPage = lazy(() => import('../pages/public/WorkoutDetailPage'));
const HowItWorksPage = lazy(() => import('../pages/public/HowItWorksPage'));
const HelpPage = lazy(() => import('../pages/public/HelpPage'));
const PrivacyPage = lazy(() => import('../pages/public/PrivacyPage'));

const SignupPage = lazy(() => import('../pages/account/SignupPage'));
const ProfilePage = lazy(() => import('../pages/account/ProfilePage'));
const ExperiencePage = lazy(() => import('../pages/account/ExperiencePage'));
const CompletePage = lazy(() => import('../pages/account/CompletePage'));

const progressPages = () => import('../pages/app/ProgressPages');
const builderPage = () => import('../pages/app/BuilderPage');
const workoutPages = () => import('../pages/app/WorkoutPages');
const DashboardPage = page(() => import('../pages/app/DashboardPage'), 'DashboardPage');
const LibraryPage = page(() => import('../pages/app/LibraryPage'), 'LibraryPage');
const MuscleMapPage = page(() => import('../pages/app/MuscleMapPage'), 'MuscleMapPage');
const AppExercisePage = page(() => import('../pages/app/ExerciseDetailPage'), 'ExerciseDetailPage');
const SetupPage = page(() => import('../pages/app/SetupPage'), 'SetupPage');
const HistoryPage = page(progressPages, 'HistoryPage');
const BodyPage = page(progressPages, 'BodyPage');
const RoutinesPage = page(() => import('../pages/app/RoutinesPage'), 'RoutinesPage');
const RoutinePage = page(() => import('../pages/app/RoutinePage'), 'RoutinePage');
const NewRoutinePage = page(builderPage, 'NewRoutinePage');
const EditRoutinePage = page(builderPage, 'EditRoutinePage');
const LivePage = page(workoutPages, 'LivePage');
const SummaryPage = page(workoutPages, 'SummaryPage');
const SettingsPage = page(() => import('../pages/app/SettingsPage'), 'SettingsPage');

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
        <Route element={<PublicSite />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/exercises" element={<ExercisesPage />} />
          <Route path="/exercises/:exerciseId" element={<ExerciseDetailPage />} />
          <Route path="/workouts" element={<WorkoutsPage />} />
          <Route path="/workouts/:workoutId" element={<WorkoutDetailPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Route>
        <Route element={<AccountSite />}>
          <Route path="/login" element={<LoginRoute />} />
          <Route
            path="/signup"
            element={
              <GuestsOnly>
                <SignupPage />
              </GuestsOnly>
            }
          />
          {/* the answers live in this layout, so they last across the three screens and no longer */}
          <Route element={<OnboardingLayout />}>
            <Route path="/onboarding" element={<CompletePage />} />
            <Route path="/onboarding/profile" element={<ProfilePage />} />
            <Route path="/onboarding/experience" element={<ExperiencePage />} />
          </Route>
        </Route>

        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppStateProvider />
            </RequireAuth>
          }
        >
          <Route element={<ShellLayout title="Welcome" />}>
            <Route index element={<DashboardPage />} />
          </Route>
          <Route element={<ShellLayout title="Exercises" />}>
            <Route path="exercises" element={<LibraryPage />} />
          </Route>
          <Route element={<ShellLayout title="Routines" />}>
            <Route path="routines" element={<RoutinesPage />} />
          </Route>
          {/* these bring their own heading and Back link */}
          <Route element={<ShellLayout />}>
            <Route path="exercises/map" element={<MuscleMapPage />} />
            <Route path="exercises/:exerciseId" element={<AppExercisePage />} />
            <Route path="routines/create" element={<NewRoutinePage />} />
            <Route path="routines/:routineId" element={<RoutinePage />} />
            <Route path="routines/:routineId/edit" element={<EditRoutinePage />} />
          </Route>
          <Route element={<ShellLayout legacy />}>
            <Route path="workout/setup/:exerciseId" element={<SetupPage />} />
            <Route path="workout/summary" element={<SummaryPage />} />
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
