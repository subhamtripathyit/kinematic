/** Checks which screen each address shows, where guards redirect, and what leaving a workout drops. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthStatus } from '../../src/cloud/AuthGate';
import { AppRoutes } from '../../src/routes/AppRoutes';
import { returnPath } from '../../src/routes/guards';
import { LIVE_PATH, SUMMARY_PATH, whatToDrop } from '../../src/routes/leaving';

const auth = vi.hoisted(() => ({ status: 'off' as string }));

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

const at = (path: string) =>
  renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, createElement(AppRoutes)));

beforeEach(() => {
  auth.status = 'off';
});

describe('app addresses', () => {
  it.each([
    ['/app', 'Choose an exercise'],
    ['/app/exercises', 'Choose an exercise'],
    ['/app/exercises/squat', 'Sets &amp; reps'],
    ['/app/workout/setup/squat', 'Sets &amp; reps'],
    ['/app/routines', 'New routine'],
    ['/app/routines/create', 'New routine'],
    ['/app/history', 'History'],
    ['/app/body', 'Body'],
    ['/app/settings', 'Appearance'],
  ])('%s shows its screen', (path, text) => {
    const html = at(path);
    expect(html).toContain(text);
    expect(html).not.toContain('Page not found');
    expect(html).not.toContain('data-redirect');
  });

  it('keeps the old styling only around screens that are not redesigned', () => {
    expect(at('/app/routines')).toContain('class="legacy"');
    expect(at('/app/settings')).not.toContain('class="legacy"');
  });

  it.each([
    ['/', '/app'],
    [LIVE_PATH, '/app/exercises'],
    [SUMMARY_PATH, '/app/history'],
    ['/app/workout/rest', LIVE_PATH],
    ['/app/routines/deleted-routine', '/app/routines'],
  ])('%s without the data it needs goes to %s', (path, target) => {
    expect(at(path)).toContain(`data-redirect="${target}"`);
  });

  it.each(['/app/workout/setup/nonsense', '/app/nonsense', '/nonsense'])('%s is reported as not found', (path) => {
    expect(at(path)).toContain('Page not found');
  });
});

describe('sign-in guard', () => {
  it('sends a signed-out visitor to /login and remembers the page', () => {
    auth.status = 'out';
    const html = at('/app/body');
    expect(html).toContain('data-redirect="/login"');
    expect(html).toContain('data-from="/app/body"');
  });

  it('waits while the saved login is being restored', () => {
    auth.status = 'loading';
    const html = at('/app/body');
    expect(html).toContain('Loading');
    expect(html).not.toContain('data-redirect');
  });

  it('shows the sign-in form at /login only when signed out', () => {
    auth.status = 'out';
    expect(at('/login')).toContain('type="password"');
    for (const status of ['off', 'in']) {
      auth.status = status;
      expect(at('/login')).toContain('data-redirect="/app"');
    }
  });

  it('offers sign-out once signed in', () => {
    auth.status = 'in';
    expect(at('/app/settings')).toContain('alex@example.com');
    expect(at('/app')).toContain('Log out');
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
