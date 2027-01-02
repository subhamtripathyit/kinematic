/** Checks which screen each address shows, where guards redirect, and what leaving a workout drops. */
import { createElement } from 'react';
import { prerender } from 'react-dom/static';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthStatus } from '../../src/cloud/AuthGate';
import { HI } from '../../src/i18n/hi';
import { AppRoutes } from '../../src/routes/AppRoutes';
import { returnPath } from '../../src/routes/guards';
import { LIVE_PATH, SUMMARY_PATH, whatToDrop } from '../../src/routes/leaving';

const auth = vi.hoisted(() => ({ status: 'off' as string }));
/** every string passed to t() while rendering */
const translated = vi.hoisted(() => new Set<string>());

vi.mock('../../src/i18n', async (original) => {
  const i18n = await original<typeof import('../../src/i18n')>();
  return {
    ...i18n,
    t: (key: string, vars?: Record<string, string | number>) => {
      translated.add(key);
      return i18n.t(key, vars);
    },
  };
});

vi.mock('../../src/cloud/supabase', () => ({ supabase: {} }));
vi.mock('../../src/cloud/AuthGate', () => ({
  useAuth: () => ({
    status: auth.status as AuthStatus,
    user: auth.status === 'in' ? { email: 'alex@example.com' } : null,
    signOut: () => {},
  }),
}));
// static rendering cannot follow a redirect, so show where it would go
vi.mock('react-router-dom', async (original) => ({
  ...(await original<typeof import('react-router-dom')>()),
  Navigate: ({ to, state }: { to: string; state?: { from?: string } }) =>
    createElement('i', { 'data-redirect': to, 'data-from': state?.from }),
}));

/** Pages are loaded on demand, so render in the mode that waits for them. */
const at = async (path: string) => {
  const { prelude } = await prerender(createElement(MemoryRouter, { initialEntries: [path] }, createElement(AppRoutes)));
  // React separates adjacent text pieces with empty comments
  return (await new Response(prelude).text()).replaceAll('<!-- -->', '');
};

beforeEach(() => {
  auth.status = 'off';
});

const PUBLIC_PAGES: [string, string][] = [
  ['/', 'Every rep'],
  ['/exercises', 'Push-up'],
  ['/exercises/squat', 'Common mistakes'],
  ['/exercises/rod-pushdown', 'Camera setup'],
  ['/workouts', 'Leg day'],
  ['/workouts/builtin-leg-day', 'Rest between exercises'],
  ['/how-it-works', 'Camera privacy'],
  ['/help', 'Help centre'],
  ['/privacy', 'Your workout history'],
];

describe('public addresses', () => {
  it.each(PUBLIC_PAGES)('%s can be read without signing in', async (path, expected) => {
    auth.status = 'out';
    const html = await at(path);
    expect(html).toContain(expected);
    expect(html).not.toContain('Page not found');
    expect(html).not.toContain('data-redirect');
  });

  it.each(['/exercises/nonsense', '/workouts/nonsense'])('%s is reported as not found', async (path) => {
    expect(await at(path)).toContain('Page not found');
  });

  it('filters the lists by the group in the address', async () => {
    const legs = await at('/exercises?group=legs');
    expect(legs).toContain('href="/exercises/squat"');
    expect(legs).not.toContain('href="/exercises/pushup"');
    const gym = await at('/workouts?group=gym');
    expect(gym).toContain('href="/workouts/builtin-push-gym"');
    expect(gym).not.toContain('href="/workouts/builtin-leg-day"');
  });

  it('does not promise a guest trial when sign-in is required', async () => {
    const open = await at('/');
    expect(open).toContain('No account is needed');
    expect(open).toContain('Try a live demo');
    auth.status = 'out';
    const closed = await at('/');
    expect(closed).not.toContain('No account is needed');
    expect(closed).toContain('Sign in to try it');
    expect(await at('/privacy')).toContain('Supabase');
  });

  it('only offers an editable copy when the builder can receive it', async () => {
    expect(await at('/workouts/builtin-leg-day')).toContain('Edit a copy');
    auth.status = 'out';
    expect(await at('/workouts/builtin-leg-day')).not.toContain('Edit a copy');
  });

  it('has Hindi for everything the public pages say', async () => {
    translated.clear();
    for (const status of ['off', 'out']) {
      auth.status = status;
      for (const [path] of PUBLIC_PAGES) await at(path);
    }
    // the shared demo and workout data are covered too, since the pages render them
    expect([...translated].filter((key) => key && !(key in HI))).toEqual([]);
  });
});

describe('app addresses', () => {
  it.each([
    ['/app', 'Training this week'],
    ['/app/exercises', 'Quick start'],
    ['/app/exercises/map', 'Muscle map'],
    ['/app/exercises/squat', 'Set up workout'],
    ['/app/workout/setup/squat', 'Sets &amp; reps'],
    ['/app/routines', 'Create a routine'],
    ['/app/routines/create', 'Build a routine'],
    ['/app/routines/builtin-leg-day', 'Start workout'],
    ['/app/history', 'History'],
    ['/app/body', 'Body'],
    ['/app/settings', 'Appearance'],
  ])('%s shows its screen', async (path, text) => {
    const html = await at(path);
    expect(html).toContain(text);
    expect(html).not.toContain('Page not found');
    expect(html).not.toContain('data-redirect');
  });

  it('keeps the old styling only around screens that are not redesigned', async () => {
    expect(await at('/app/history')).toContain('class="legacy"');
    for (const path of ['/app', '/app/exercises', '/app/routines', '/app/settings']) {
      expect(await at(path)).not.toContain('class="legacy"');
    }
  });

  it('shows an empty dashboard before the first workout, without made-up numbers', async () => {
    const html = await at('/app');
    expect(html).toContain('No workouts yet');
    expect(html).not.toContain('Train again');
    expect(html).toContain('0 of 3 days');
  });

  it('filters the library by the address and offers a quick start', async () => {
    const legs = await at('/app/exercises?muscle=legs');
    expect(legs).toContain('href="/app/exercises/squat"');
    expect(legs).not.toContain('href="/app/exercises/pushup"');
    expect(legs).toContain('href="/app/workout/setup/squat"');
  });

  it('has Hindi for everything the redesigned app screens say', async () => {
    translated.clear();
    for (const path of ['/app', '/app/exercises', '/app/exercises/map', '/app/exercises/plank', '/app/routines', '/app/routines/builtin-push-gym', '/app/routines/create']) {
      await at(path);
    }
    expect([...translated].filter((key) => key && !(key in HI))).toEqual([]);
  });

  it.each([
    [LIVE_PATH, '/app/exercises'],
    [SUMMARY_PATH, '/app/history'],
    ['/app/workout/rest', LIVE_PATH],
    ['/app/routines/deleted-routine', '/app/routines'],
    ['/app/routines/builtin-leg-day/edit', '/app/routines'],
  ])('%s without the data it needs goes to %s', async (path, target) => {
    expect(await at(path)).toContain(`data-redirect="${target}"`);
  });

  it.each(['/app/workout/setup/nonsense', '/app/exercises/nonsense', '/app/nonsense', '/nonsense'])('%s is reported as not found', async (path) => {
    expect(await at(path)).toContain('Page not found');
  });
});

describe('sign-in guard', () => {
  it('sends a signed-out visitor to /login and remembers the page', async () => {
    auth.status = 'out';
    const html = await at('/app/body');
    expect(html).toContain('data-redirect="/login"');
    expect(html).toContain('data-from="/app/body"');
  });

  it('waits while the saved login is being restored', async () => {
    auth.status = 'loading';
    const html = await at('/app/body');
    expect(html).toContain('Loading');
    expect(html).not.toContain('data-redirect');
  });

  it('shows the sign-in form at /login only when signed out', async () => {
    auth.status = 'out';
    expect(await at('/login')).toContain('type="password"');
    for (const status of ['off', 'in']) {
      auth.status = status;
      expect(await at('/login')).toContain('data-redirect="/app"');
    }
  });

  it('offers sign-out once signed in', async () => {
    auth.status = 'in';
    expect(await at('/app/settings')).toContain('alex@example.com');
    expect(await at('/app')).toContain('Log out');
  });

  it('only returns to pages inside the app', () => {
    expect(returnPath({ from: '/app/history' })).toBe('/app/history');
    expect(returnPath({ from: 'https://example.com' })).toBe('/app');
    expect(returnPath({ from: '/application' })).toBe('/app');
    expect(returnPath(null)).toBe('/app');
  });
});

describe('leaving a screen', () => {
  it('ends the workout but keeps the recording when it finishes', () => {
    expect(whatToDrop(LIVE_PATH, SUMMARY_PATH)).toEqual({ workout: true, recording: false, downloadOffer: false });
  });

  it('drops the workout and recording when navigating away mid-set', () => {
    expect(whatToDrop(LIVE_PATH, '/app/history')).toEqual({ workout: true, recording: true, downloadOffer: false });
  });

  it('stops offering the video after leaving the summary', () => {
    expect(whatToDrop(SUMMARY_PATH, '/app/history').downloadOffer).toBe(true);
  });

  it('does nothing while staying put', () => {
    expect(whatToDrop(LIVE_PATH, LIVE_PATH)).toEqual({ workout: false, recording: false, downloadOffer: false });
  });
});
