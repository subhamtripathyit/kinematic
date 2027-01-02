/** Sign-in, signup and onboarding screens: what they show, where they redirect and what they check. */
import { createElement } from 'react';
import { prerender } from 'react-dom/static';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthStatus } from '../../src/cloud/AuthGate';
import { HI } from '../../src/i18n/hi';
import CompletePage from '../../src/pages/account/CompletePage';
import { NO_ANSWERS, invalidFields, readNumber, type Answers } from '../../src/pages/account/answers';
import { AppRoutes } from '../../src/routes/AppRoutes';

const auth = vi.hoisted(() => ({ status: 'off' as string }));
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
  useAuth: () => ({ status: auth.status as AuthStatus, user: null, signOut: () => {} }),
}));
// static rendering cannot follow a redirect, so show where it would go
vi.mock('react-router-dom', async (original) => ({
  ...(await original<typeof import('react-router-dom')>()),
  Navigate: ({ to }: { to: string }) => createElement('i', { 'data-redirect': to }),
}));

const render = async (path: string, element = createElement(AppRoutes)) => {
  const { prelude } = await prerender(createElement(MemoryRouter, { initialEntries: [path] }, element));
  return (await new Response(prelude).text()).replaceAll('<!-- -->', '');
};

const DONE: Answers = { level: 3, height: '172', weight: '68,5', bodyFat: '', finished: true };

/** The completion screen, given answers as the onboarding layout would. */
const complete = (answers: Answers) =>
  render(
    '/onboarding',
    createElement(
      Routes,
      null,
      createElement(
        Route,
        { element: createElement(Outlet, { context: { answers, update: () => {}, reset: () => {} } }) },
        createElement(Route, { path: '/onboarding', element: createElement(CompletePage) }),
      ),
    ),
  );

/** The `to` of the header's "Get started" link. */
const startLink = (html: string) => /href="([^"]*)"[^>]*>Get started/.exec(html)?.[1];

beforeEach(() => {
  auth.status = 'out';
});

describe('signup preview', () => {
  it('says nothing is created, takes no input and offers the way to log in', async () => {
    const html = await render('/signup');
    expect(html).toContain('no account is created and nothing is saved');
    expect(html).not.toContain('<form');
    expect(html.match(/<input[^>]*readOnly=""/g)).toHaveLength(2);
    expect(html).toContain('href="/login"');
    expect(html).toContain('href="/onboarding/profile"');
  });

  it('points to the app instead of sign-in when Supabase is not configured', async () => {
    auth.status = 'off';
    const html = await render('/signup');
    expect(html).toContain('href="/app"');
    expect(html).not.toContain('href="/login"');
  });

  it('is skipped by someone already signed in', async () => {
    auth.status = 'in';
    expect(await render('/signup')).toContain('data-redirect="/app"');
  });

  it('is where "Get started" leads a signed-out visitor, and only them', async () => {
    expect(startLink(await render('/'))).toBe('/signup');
    for (const status of ['off', 'in']) {
      auth.status = status;
      expect(startLink(await render('/'))).toBe('/app');
    }
  });
});

describe('sign-in screen', () => {
  it('keeps the invite-only wording, autofill hints and a labelled password toggle', async () => {
    const html = await render('/login');
    expect(html).toContain('invite-only');
    expect(html).toContain('autoComplete="email"');
    expect(html).toContain('autoComplete="current-password"');
    expect(html).toMatch(/aria-pressed="false"[^>]*>Show</);
    expect(html).toContain('href="/signup"');
  });
});

describe('onboarding', () => {
  it('starts with an unchosen level and says nothing is saved', async () => {
    const html = await render('/onboarding/profile');
    expect(html).toContain('Nothing you enter here is saved or sent');
    expect(html).toContain('>Choose<');
    expect(html).not.toContain('aria-invalid');
  });

  it('offers the six real levels', async () => {
    const html = await render('/onboarding/experience');
    expect(html.match(/type="radio" class="sr-only"|class="sr-only" type="radio"|type="radio"[^>]*name="level"/g)).toHaveLength(6);
    expect(html).toContain('Absolute beginner');
    expect(html).toContain('3+ years');
  });

  it('cannot reach the completion screen without finishing the profile', async () => {
    expect(await render('/onboarding')).toContain('data-redirect="/onboarding/profile"');
    expect(await complete({ ...DONE, finished: false })).toContain('data-redirect="/onboarding/profile"');
  });

  it('sums up the answers and states that no account exists', async () => {
    const html = await complete(DONE);
    expect(html).toContain('Level 3 of 6 · Novice');
    expect(html).toContain('68.5');
    expect(html).toContain('Not entered');
    expect(html).toContain('No account was created');
  });

  it('asks for a level, a believable height and weight, and no body fat', () => {
    expect(invalidFields(NO_ANSWERS)).toEqual(['level', 'height', 'weight']);
    expect(invalidFields(DONE)).toEqual([]);
    expect(invalidFields({ ...DONE, height: '17', weight: '900', bodyFat: '120' })).toEqual(['height', 'weight', 'bodyFat']);
    expect(invalidFields({ ...DONE, bodyFat: 'about 20' })).toEqual(['bodyFat']);
    expect(readNumber(' 68,5 ')).toBe(68.5);
    expect(readNumber('')).toBeNaN();
    expect(readNumber('-3')).toBeNaN();
  });

  it('has Hindi for everything these screens say', async () => {
    translated.clear();
    for (const status of ['off', 'out']) {
      auth.status = status;
      for (const path of ['/login', '/signup', '/onboarding/profile', '/onboarding/experience']) await render(path);
      await complete(DONE);
    }
    expect([...translated].filter((key) => key && !(key in HI))).toEqual([]);
  });
});
