/** What the onboarding preview asks for and how it is checked. Held in memory only, never saved. */
import { isLevel, type Level } from '../../engine/exercises/levels';
import { MAX_CM, MAX_KG, MIN_CM, MIN_KG } from '../../state/body';

export interface Answers {
  level: Level | null;
  height: string;
  weight: string;
  bodyFat: string;
  /** "Finish setup" was accepted and nothing has changed since */
  finished: boolean;
}

export const NO_ANSWERS: Answers = { level: null, height: '', weight: '', bodyFat: '', finished: false };

export type Field = 'level' | 'height' | 'weight' | 'bodyFat';

/** A typed number; a decimal comma is accepted. NaN for anything else. */
export function readNumber(text: string): number {
  const value = text.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(value) ? Number(value) : NaN;
}

const within = (text: string, min: number, max: number) => {
  const n = readNumber(text);
  return n >= min && n <= max;
};

/** The fields that stop the setup from finishing, in screen order. Body fat may be left empty. */
export function invalidFields({ level, height, weight, bodyFat }: Answers): Field[] {
  const fat = readNumber(bodyFat);
  const bad: [Field, boolean][] = [
    ['level', !isLevel(level)],
    ['height', !within(height, MIN_CM, MAX_CM)],
    ['weight', !within(weight, MIN_KG, MAX_KG)],
    ['bodyFat', bodyFat.trim() !== '' && !(fat > 0 && fat < 100)],
  ];
  return bad.filter(([, invalid]) => invalid).map(([field]) => field);
}
