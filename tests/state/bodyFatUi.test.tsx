/** Checks body-fat entry controls and displayed values. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BodyFatSection } from '../../src/ui/body/BodyFatSection';
import { BodyFatChart } from '../../src/ui/body/BodyFatChart';
import type { BodyData, BodyFatEntry } from '../../src/state/body';

const visual: BodyFatEntry = { id: 'a', date: '2026-12-19', reference: 'female', rangeIndex: 2 };
const measured: BodyFatEntry = { id: 'b', date: '2026-12-20', reference: 'female', rangeIndex: 3, measuredPercent: 32.4 };

describe('body-fat UI', () => {
  it('shows six reference choices and keeps a measured value distinct from the visual range', () => {
    const data: BodyData = { unit: 'kg', goal: null, entries: [], bodyFatEntries: [visual, measured] };
    const html = renderToStaticMarkup(createElement(BodyFatSection, { data, onChange: () => {} }));
    expect((html.match(/class="[^\"]*rangeLabel/g) ?? [])).toHaveLength(6);
    expect(html).toContain('Entered measurement');
    expect(html).toContain('32.4%');
    expect(html).toContain('30–35%');
  });

  it('draws a range for every entry and a point only for a measured value', () => {
    const html = renderToStaticMarkup(createElement(BodyFatChart, { entries: [measured, visual] }));
    expect((html.match(/<rect /g) ?? [])).toHaveLength(2);
    expect((html.match(/<circle /g) ?? [])).toHaveLength(1);
    expect(html).toContain('Visual estimate');
  });
});
