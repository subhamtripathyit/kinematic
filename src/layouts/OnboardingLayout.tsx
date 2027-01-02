/** Keeps the onboarding answers while moving between its screens; leaving or reloading forgets them. */
import { useMemo, useState } from 'react';
import { Outlet, useOutletContext } from 'react-router-dom';
import { NO_ANSWERS, type Answers } from '../pages/account/answers';

interface Onboarding {
  answers: Answers;
  /** any change reopens the setup unless it says otherwise */
  update: (patch: Partial<Answers>) => void;
  reset: () => void;
}

export function OnboardingLayout() {
  const [answers, setAnswers] = useState(NO_ANSWERS);
  const value = useMemo<Onboarding>(
    () => ({
      answers,
      update: (patch) => setAnswers((now) => ({ ...now, finished: false, ...patch })),
      reset: () => setAnswers(NO_ANSWERS),
    }),
    [answers],
  );
  return <Outlet context={value} />;
}

export const useOnboarding = () => useOutletContext<Onboarding>();
