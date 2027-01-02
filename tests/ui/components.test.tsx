/** Checks the shared redesign components: theme memory, navigation state and accessibility attributes. */
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExerciseCard } from '../../src/components/exercise/ExerciseCard';
import { MobileNav } from '../../src/components/navigation/MobileNav';
import { ButtonLink } from '../../src/components/ui/Button';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { TextField } from '../../src/components/ui/TextField';
import { THEME_KEY, readTheme, setTheme } from '../../src/hooks/useTheme';

const at = (path: string, element: ReactElement) =>
  renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [path] }, element));

describe('theme', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('remembers the chosen theme', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    });
    setTheme('light');
    expect(store.get(THEME_KEY)).toBe('light');
    expect(readTheme()).toBe('light');
  });

  it('still switches when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    });
    setTheme('light');
    expect(readTheme()).toBe('light');
    setTheme('dark');
    expect(readTheme()).toBe('dark');
  });
});

describe('shared components', () => {
  it('marks only the current tab', () => {
    const html = at('/app/exercises/squat', createElement(MobileNav));
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="page"[^>]*href="\/app\/exercises"/);
  });

  it('renders a button-styled link and an exercise card', () => {
    expect(at('/', createElement(ButtonLink, { to: '/signup' }, 'Go'))).toMatch(/href="\/signup"/);
    const card = at('/', createElement(ExerciseCard, { to: '/exercises/squat', title: 'Squat', meta: ['Legs'], photoId: 'squat' }));
    expect(card).toContain('training.webp');
    expect(card).toContain('Legs');
  });

  it('keeps progress inside its range', () => {
    const html = renderToStaticMarkup(createElement(ProgressBar, { value: 12, max: 10, label: 'Reps' }));
    expect(html).toContain('aria-valuenow="10"');
    expect(html).toContain('width:100%');
  });

  it('ties a field error to its input', () => {
    const html = renderToStaticMarkup(createElement(TextField, { id: 'h', label: 'Height', error: 'Required' }));
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="h-note"');
  });
});
