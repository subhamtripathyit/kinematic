/** Decides what in-memory workout data to drop when the URL moves from one screen to another. */
export const LIVE_PATH = '/app/workout/live';
export const SUMMARY_PATH = '/app/workout/summary';

export function whatToDrop(from: string, to: string) {
  return {
    /** left a running workout: forward must not silently restart it */
    workout: from === LIVE_PATH && to !== LIVE_PATH,
    /** a recording only lives through the workout and its summary */
    recording: to !== LIVE_PATH && to !== SUMMARY_PATH,
    /** coming back to the summary later must not offer a video that is gone */
    downloadOffer: from === SUMMARY_PATH && to !== SUMMARY_PATH,
  };
}
