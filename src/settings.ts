import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { DateKey } from './data/schedule';
import { findStreet, useData } from './data/sectors';
import { recordDone } from './gameStore';
import { Lang } from './i18n';

const KEYS = {
  lang: 'lang',
  notif: 'notificationsEnabled',
  street: 'streetId',
  /** Vechea oră unică de seară (până la 1.4.x); acum se citește doar „oprit”. */
  eveLegacy: 'eveHour',
  /** Ora primului memento de seară din serie (1.5+). */
  eve: 'eveStartHour',
  morning: 'morningHour',
  done: 'doneDates',
  batteryTip: 'batteryTipDismissed',
  analytics: 'analyticsEnabled',
  sharePrompt: 'sharePromptShown',
};

/** Ora mementoului; `null` = mementoul e oprit. */
export type ReminderHour = number | null;

export interface ReminderTimes {
  eve: ReminderHour;
  morning: ReminderHour;
}

/**
 * Seara dinainte, mementoul se repetă la aceste ore până la „Da, am scos gunoiul”.
 * `times.eve` e ora de la care începe seria (implicit 16:00 → 16, 18, 20, 21).
 */
export const EVE_SERIES = [16, 18, 20, 21];
export const eveHours = (start: number) => EVE_SERIES.filter((h) => h >= start);

export const DEFAULT_TIMES: ReminderTimes = { eve: 16, morning: 6 };
export const EVE_OPTIONS = EVE_SERIES;

/** În ziua ridicării, la fel: 6, 7, 8 (de la ora aleasă). */
export const MORNING_SERIES = [6, 7, 8];
export const morningHours = (start: number) => MORNING_SERIES.filter((h) => h >= start);
export const MORNING_OPTIONS = MORNING_SERIES;

/** Limba implicită e româna, indiferent de limba telefonului; engleza se alege din aplicație. */
const DEFAULT_LANG: Lang = 'ro';

const parseHour = (v: string | null, fallback: ReminderHour): ReminderHour => {
  if (v === null) return fallback;
  if (v === 'off') return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 23 ? n : fallback;
};

/** O oră care nu e în serie devine prima oră din serie de după ea (sau ultima). */
const snap = (h: ReminderHour, series: number[]): ReminderHour =>
  h === null || series.includes(h) ? h : (series.find((x) => x >= h) ?? series[series.length - 1]);

const save = (key: string, value: string) => AsyncStorage.setItem(key, value).catch(() => undefined);

/** Citește setările direct din memorie (folosit și de widget, în afara aplicației). */
export async function readStoredSettings() {
  const entries = Object.fromEntries(await AsyncStorage.multiGet(Object.values(KEYS)));
  const lang = entries[KEYS.lang];
  let done: DateKey[] = [];
  try {
    const parsed = JSON.parse(entries[KEYS.done] ?? '[]');
    if (Array.isArray(parsed)) done = parsed.filter((d) => typeof d === 'string');
  } catch {
    // valoare coruptă – se ignoră
  }
  return {
    lang: (lang === 'ro' || lang === 'en' ? lang : DEFAULT_LANG) as Lang,
    notificationsEnabled: entries[KEYS.notif] !== '0',
    streetId: entries[KEYS.street] ?? null,
    times: {
      // Cine oprise mementoul de seară îl păstrează oprit; ceilalți primesc seria nouă de la 16:00.
      eve: parseHour(entries[KEYS.eve], entries[KEYS.eveLegacy] === 'off' ? null : DEFAULT_TIMES.eve),
      // Ore vechi din afara seriei (ex. 05:00) trec la prima oră validă de după ele.
      morning: snap(parseHour(entries[KEYS.morning], DEFAULT_TIMES.morning), MORNING_SERIES),
    } as ReminderTimes,
    doneDates: done,
    batteryTipDismissed: entries[KEYS.batteryTip] === '1',
    analyticsEnabled: entries[KEYS.analytics] !== '0',
    sharePromptShown: entries[KEYS.sharePrompt] === '1',
  };
}

const trimDone = (dates: DateKey[]) => [...new Set(dates)].sort().slice(-20);

/** „Da” apăsat din notificare cu aplicația închisă: salvează ziua direct în memorie. */
export async function storeDoneDate(date: DateKey) {
  const { doneDates } = await readStoredSettings();
  await AsyncStorage.setItem(KEYS.done, JSON.stringify(trimDone([...doneDates, date])));
  await recordDone(date, true);
}

/** Setările locale ale aplicației, păstrate pe telefon. */
export function useSettings() {
  const data = useData();
  const [loaded, setLoaded] = useState(false);
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);
  const [notificationsEnabled, setNotifState] = useState(true);
  const [streetId, setStreetId] = useState<string | null>(null);
  const [times, setTimesState] = useState<ReminderTimes>(DEFAULT_TIMES);
  const [doneDates, setDoneDates] = useState<DateKey[]>([]);
  const [batteryTipDismissed, setBatteryTipDismissed] = useState(true);
  const [analyticsEnabled, setAnalyticsState] = useState(true);
  const [sharePromptShown, setSharePromptShown] = useState(true);

  useEffect(() => {
    readStoredSettings()
      .then((s) => {
        setLangState(s.lang);
        setNotifState(s.notificationsEnabled);
        setStreetId(s.streetId);
        setTimesState(s.times);
        setDoneDates(s.doneDates);
        setBatteryTipDismissed(s.batteryTipDismissed);
        setAnalyticsState(s.analyticsEnabled);
        setSharePromptShown(s.sharePromptShown);
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
    // „Da” poate fi apăsat din notificare cât aplicația stă în fundal – la revenire se recitește.
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      readStoredSettings()
        .then((s) => setDoneDates((prev) => (prev.join() === s.doneDates.join() ? prev : s.doneDates)))
        .catch(() => undefined);
    });
    return () => sub.remove();
  }, []);

  // O stradă salvată care nu mai există în program duce înapoi la alegerea străzii.
  const street = findStreet(streetId, data);

  return {
    loaded,
    lang,
    setLang: (l: Lang) => {
      setLangState(l);
      save(KEYS.lang, l);
    },
    notificationsEnabled,
    setNotificationsEnabled: (v: boolean) => {
      setNotifState(v);
      save(KEYS.notif, v ? '1' : '0');
    },
    street,
    setStreet: (id: string) => {
      setStreetId(id);
      save(KEYS.street, id);
    },
    times,
    setTimes: (t: ReminderTimes) => {
      setTimesState(t);
      save(KEYS.eve, t.eve === null ? 'off' : String(t.eve));
      save(KEYS.morning, t.morning === null ? 'off' : String(t.morning));
    },
    doneDates,
    /** „Am scos-o”: marchează ziua (sau anulează marcajul). Păstrează doar datele recente. */
    setDone: (date: DateKey, done: boolean) => {
      recordDone(date, done);
      setDoneDates((prev) => {
        const trimmed = trimDone(done ? [...prev, date] : prev.filter((d) => d !== date));
        save(KEYS.done, JSON.stringify(trimmed));
        return trimmed;
      });
    },
    batteryTipDismissed,
    dismissBatteryTip: () => {
      setBatteryTipDismissed(true);
      save(KEYS.batteryTip, '1');
    },
    /** Statistici anonime (implicit pornite, se pot opri din Setări). */
    analyticsEnabled,
    setAnalyticsEnabled: (v: boolean) => {
      setAnalyticsState(v);
      save(KEYS.analytics, v ? '1' : '0');
    },
    /** Popup-ul „Trimiți unui vecin?” apare o singură dată. */
    sharePromptShown,
    markSharePromptShown: () => {
      setSharePromptShown(true);
      save(KEYS.sharePrompt, '1');
    },
  };
}

export type Settings = ReturnType<typeof useSettings>;
