/** Checks the signed-in exercise filters and how they are kept in the address. */
import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../../src/engine/exercises';
import { filterParams, findComingSoon, findExercises, readFilters } from '../../src/pages/app/library';

const ids = (query: string) => findExercises(readFilters(new URLSearchParams(query))).map((e) => e.id);

describe('exercise filters', () => {
  it('shows everything by default', () => {
    expect(ids('')).toHaveLength(EXERCISES.length);
    expect(ids('muscle=nonsense&equipment=nonsense')).toHaveLength(EXERCISES.length);
  });

  it('combines muscle group, equipment and search', () => {
    expect(ids('muscle=legs')).toContain('squat');
    expect(ids('muscle=legs')).not.toContain('pushup');
    expect(ids('muscle=upper')).toEqual(expect.arrayContaining(['pushup', 'bicep-curl']));
    expect(ids('muscle=legs&equipment=gym')).toEqual(expect.arrayContaining(['weighted-squat']));
    expect(ids('muscle=legs&equipment=gym')).not.toContain('squat');
    expect(ids('muscle=legs&q=SQUAT')).toEqual(['squat', 'weighted-squat']);
    expect(ids('q=no such thing')).toEqual([]);
  });

  it('lists announced gym exercises unless only bodyweight is wanted', () => {
    expect(findComingSoon(readFilters(new URLSearchParams('muscle=back'))).map((c) => c.name)).toEqual(['Lat pulldown']);
    expect(findComingSoon(readFilters(new URLSearchParams('equipment=bodyweight')))).toEqual([]);
  });

  it('puts only active filters in the address', () => {
    expect(filterParams({ muscle: 'all', equipment: 'all', query: '' })).toEqual({});
    expect(filterParams({ muscle: 'core', equipment: 'all', query: 'pl' })).toEqual({ muscle: 'core', q: 'pl' });
  });
});
