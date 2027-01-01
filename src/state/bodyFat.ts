/** Defines visual body-fat reference ranges and resolves saved selections. */
import type { BodyFatEntry, BodyFatReference } from './body';

/** Broad illustration labels. These are visual references, not measured thresholds. */
export const BODY_FAT_RANGES: Record<BodyFatReference, { label: string; min: number; max: number | null }[]> = {
  male: [
    { label: 'Below 10%', min: 0, max: 10 },
    { label: '10–15%', min: 10, max: 15 },
    { label: '15–20%', min: 15, max: 20 },
    { label: '20–25%', min: 20, max: 25 },
    { label: '25–30%', min: 25, max: 30 },
    { label: '30% or above', min: 30, max: null },
  ],
  female: [
    { label: 'Below 20%', min: 0, max: 20 },
    { label: '20–25%', min: 20, max: 25 },
    { label: '25–30%', min: 25, max: 30 },
    { label: '30–35%', min: 30, max: 35 },
    { label: '35–40%', min: 35, max: 40 },
    { label: '40% or above', min: 40, max: null },
  ],
};

export function bodyFatRange(entry: BodyFatEntry) {
  return BODY_FAT_RANGES[entry.reference][entry.rangeIndex];
}
