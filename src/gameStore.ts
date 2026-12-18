import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { DateKey } from './data/schedule';
import { GameLog } from './game';

const KEY_LOG = 'gameLog';
const KEY_RANK = 'gameRankShown';
const listeners = new Set<() => void>();

async function read(): Promise<{ log: GameLog; rankShown: number }> {
  const log: GameLog = { done: {}, shares: [] };
  let rankShown = 0;
  try {
    const [[, raw], [, rank]] = await AsyncStorage.multiGet([KEY_LOG, KEY_RANK]);
    const parsed = JSON.parse(raw ?? '{}');
    if (parsed.done && typeof parsed.done === 'object') log.done = parsed.done;
    if (Array.isArray(parsed.shares)) log.shares = parsed.shares;
    rankShown = Number(rank) || 0;
  } catch {
    // valoare coruptă – se pornește de la zero
  }
  return { log, rankShown };
}

// Scrierile se fac pe rând, ca două bifări apropiate să nu se suprascrie.
let queue: Promise<unknown> = Promise.resolve();
function update(change: (log: GameLog) => void): Promise<void> {
  const next = queue.then(async () => {
    const { log } = await read();
    change(log);
    await AsyncStorage.setItem(KEY_LOG, JSON.stringify(log));
    listeners.forEach((l) => l());
  });
  queue = next.catch(() => undefined);
  return next.catch(() => undefined);
}

export const recordDone = (date: DateKey, done: boolean) =>
  update((log) => {
    if (!done) delete log.done[date];
    else log.done[date] ??= Date.now(); // prima bifare contează (seara = mai multe puncte)
  });

export const recordShare = (day: DateKey) =>
  update((log) => {
    if (!log.shares.includes(day)) log.shares.push(day);
  });

/** Istoricul jocului; `null` până se citește. Se reîmprospătează și la revenirea în aplicație. */
export function useGame() {
  const [state, setState] = useState<{ log: GameLog; rankShown: number } | null>(null);
  useEffect(() => {
    const load = () => {
      read().then(setState);
    };
    load();
    listeners.add(load);
    const sub = AppState.addEventListener('change', (st) => st === 'active' && load());
    return () => {
      listeners.delete(load);
      sub.remove();
    };
  }, []);
  return {
    state,
    markRankShown: (rank: number) => {
      setState((s) => s && { ...s, rankShown: rank });
      AsyncStorage.setItem(KEY_RANK, String(rank)).catch(() => undefined);
    },
  };
}
