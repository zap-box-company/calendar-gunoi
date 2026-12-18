/** Jocul: punctele se calculează din istoricul bifărilor (fără contor salvat, deci nu se pot „fermă”). */
import { DateKey, Schedule, toKey } from './data/schedule';

export interface GameLog {
  /** Ziua ridicării → momentul (ms) în care a fost bifată „Am scos-o”. */
  done: Record<DateKey, number>;
  /** Zilele în care a fost trimisă gluma. */
  shares: DateKey[];
}

export const POINTS = { early: 15, sameDay: 10, streak: 20, month: 50, share: 2 };
export const STREAK_LENGTH = 4;
/** Pragul de puncte al fiecărui rang; numele sunt în i18n (`ranks`), în aceeași ordine. */
export const RANK_POINTS = [0, 100, 300, 700, 1200, 2000];
export const RANK_EMOJI = ['🐣', '🥉', '🟡', '🧹', '🏅', '👑'];

export const pointsFor = (pickup: DateKey, markedOn: DateKey) => (markedOn < pickup ? POINTS.early : POINTS.sameDay);

export const rankOf = (points: number) => RANK_POINTS.filter((p) => points >= p).length - 1;

// shortcut: bonusurile de serie și de lună folosesc programul străzii curente, deci se pot schimba
// la mutarea pe altă stradă. De salvat pe loc dacă apare clasamentul între vecini.
export function score(log: GameLog, schedule: Schedule, today: DateKey): { points: number; streak: number } {
  let points = new Set(log.shares).size * POINTS.share;
  for (const [date, at] of Object.entries(log.done)) points += pointsFor(date, toKey(new Date(at)));

  let streak = 0;
  const months = new Map<string, boolean>();
  for (const [date] of schedule.byDate) {
    const done = date in log.done;
    const month = date.slice(0, 7);
    months.set(month, (months.get(month) ?? true) && done);
    if (done) {
      streak += 1;
      if (streak % STREAK_LENGTH === 0) points += POINTS.streak;
    } else if (date < today) {
      streak = 0;
    }
  }
  points += [...months.values()].filter(Boolean).length * POINTS.month;
  return { points, streak };
}
