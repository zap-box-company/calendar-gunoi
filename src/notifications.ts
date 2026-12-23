import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Linking, Platform } from 'react-native';
import { DateKey, Schedule, WasteType, addDays, fromKey } from './data/schedule';
import { Street, scheduleFor } from './data/sectors';
import { Lang, longDate, strings } from './i18n';
import { funnyLine } from './funnyLines';
import { ReminderTimes, eveHours, morningHours, storeDoneDate } from './settings';
import { WASTE_PALETTE } from './theme';

export const CHANNEL_ID = 'ridicari';
/** Categoria mementourilor (seara și dimineața): „Ai scos gunoiul?” cu „Da” / „Snooze”. */
const REMINDER_CATEGORY = 'pickup-reminder';
export const ACTION_DONE = 'done';
export const ACTION_SNOOZE = 'snooze';
const SNOOZE_MINUTES = 30;
/** Pe Android, butoanele rulează sarcina aceasta când aplicația e în fundal sau închisă. */
const ACTION_TASK = 'calendar-gunoi-notification-action';

export type ReminderKind = 'eve' | 'morning';

export interface Reminder {
  at: Date;
  date: DateKey;
  kind: ReminderKind;
}

/** Android permite max. ~500 alarme/aplicație, iOS 64 notificări programate. */
const MAX_SCHEDULED = Platform.OS === 'android' ? 200 : 60;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const reminderId = (r: Reminder) => `${r.date}-${r.kind}-${r.at.getHours()}`;
/** Un singur snooze în așteptare pe zi; un snooze nou îl înlocuiește. */
const snoozeId = (date: DateKey) => `${date}-snooze`;
const isSnooze = (id: string) => id.endsWith('-snooze');

async function setup(lang: Lang) {
  const s = strings(lang);
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: s.channelName,
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  // Pe Android butoanele merg și fără să deschidă aplicația (prin ACTION_TASK); pe iOS „Da”
  // deschide aplicația, altfel n-ar fi primit cu aplicația închisă.
  await Notifications.setNotificationCategoryAsync(REMINDER_CATEGORY, [
    { identifier: ACTION_DONE, buttonTitle: s.doneAction, options: { opensAppToForeground: Platform.OS !== 'android' } },
    { identifier: ACTION_SNOOZE, buttonTitle: s.snoozeAction, options: { opensAppToForeground: false } },
  ]).catch(() => undefined);
}

/**
 * Pentru fiecare zi de ridicare: seria de seară cu o zi înainte (implicit 16, 18, 20, 21)
 * și seria de dimineață în ziua ridicării (implicit 6, 7, 8). Un memento cu ora `null` e oprit.
 */
export function allReminders(schedule: Schedule, times: ReminderTimes): Reminder[] {
  return schedule.byDate
    .flatMap(([date]) => {
      const out: Reminder[] = [];
      if (times.eve !== null) {
        for (const h of eveHours(times.eve)) {
          const eve = fromKey(addDays(date, -1));
          eve.setHours(h, 0, 0, 0);
          out.push({ at: eve, date, kind: 'eve' });
        }
      }
      if (times.morning !== null) {
        for (const h of morningHours(times.morning)) {
          const morning = fromKey(date);
          morning.setHours(h, 0, 0, 0);
          out.push({ at: morning, date, kind: 'morning' });
        }
      }
      return out;
    })
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** După „Da, am scos gunoiul” nu mai vine niciun memento pentru ziua respectivă. */
const isSkipped = (r: Reminder, doneDates: DateKey[]) => doneDates.includes(r.date);

export const nextReminder = (schedule: Schedule, times: ReminderTimes, doneDates: DateKey[], now: Date) =>
  allReminders(schedule, times).find((r) => r.at > now && !isSkipped(r, doneDates));

export function reminderContent(lang: Lang, street: Street, date: DateKey, kind: ReminderKind) {
  const s = strings(lang);
  const pickups = scheduleFor(street).pickupsOn(date);
  // Titlul e întrebarea; ce deșeu se ridică (nu culoarea pubelei) e în rândurile de dedesubt.
  const lines = pickups.map((p) => {
    const w = s.waste[p.type];
    const note = p.note ? `\n   ${p.note[lang]}` : '';
    return `${WASTE_PALETTE[p.type].emoji} ${w.title} – ${w.container}${note}`;
  });
  const types = pickups.map((p) => p.type);
  const baseBody = [
    ...lines,
    kind === 'eve' ? `${s.eveFooter} (${longDate(lang, date)})` : s.morningFooter,
    `📍 ${s.street(street.name)}`,
  ].join('\n');
  // Gluma e alta la fiecare notificare; baseBody (fără glumă) o păstrează Snooze-ul.
  const funny = funnyLine(lang, types);
  return {
    title: kind === 'eve' ? s.eveTitle() : s.morningTitle(),
    body: funny ? `😄 ${funny}\n${baseBody}` : baseBody,
    data: { date, street: street.id, kind, lang, types, baseBody },
    categoryIdentifier: REMINDER_CATEGORY,
  };
}

export async function hasPermission() {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function requestPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export interface RescheduleInput {
  enabled: boolean;
  lang: Lang;
  street: Street | undefined;
  times: ReminderTimes;
  doneDates: DateKey[];
}

// Programările sunt serializate ca două apeluri rapide (ex. schimbarea străzii) să nu se amestece.
let queue: Promise<unknown> = Promise.resolve();

/**
 * Șterge toate mementourile și le programează din nou pe cele viitoare pentru strada aleasă.
 * Returnează câte mementouri au fost programate.
 */
export function reschedule({ enabled, lang, street, times, doneDates }: RescheduleInput): Promise<number> {
  const run = queue
    .catch(() => undefined)
    .then(async () => {
      // Snooze-urile cerute de utilizator rămân (doar dacă ziua nu e bifată și mementourile sunt pornite).
      const keep = enabled && !!street;
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      await Promise.all(
        scheduled
          .filter((n) => !(keep && isSnooze(n.identifier) && !doneDates.includes(String(n.content.data?.date))))
          .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
      );
      if (!enabled || !street || !(await hasPermission())) return 0;
      await setup(lang);

      const now = new Date();
      const upcoming = allReminders(scheduleFor(street), times)
        .filter((r) => r.at > now && !isSkipped(r, doneDates))
        .slice(0, MAX_SCHEDULED);
      for (const r of upcoming) {
        await Notifications.scheduleNotificationAsync({
          identifier: reminderId(r),
          content: reminderContent(lang, street, r.date, r.kind),
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: r.at,
            channelId: CHANNEL_ID,
          },
        });
      }
      return upcoming.length;
    });
  queue = run;
  return run;
}

export async function sendTest(lang: Lang, street: Street, date: DateKey) {
  await setup(lang);
  const content = reminderContent(lang, street, date, 'eve');
  await Notifications.scheduleNotificationAsync({
    content: { ...content, data: { ...content.data, test: true } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
      channelId: CHANNEL_ID,
    },
  });
}

/** „Da”: anulează restul mementourilor zilei și le închide pe cele deja afișate. */
async function clearRemindersFor(date: DateKey) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content.data?.date === date)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
  const presented = await Notifications.getPresentedNotificationsAsync();
  await Promise.all(
    presented
      .filter((n) => n.request.content.data?.date === date)
      .map((n) => Notifications.dismissNotificationAsync(n.request.identifier)),
  );
}

const dismiss = (response: Notifications.NotificationResponse) =>
  Notifications.dismissNotificationAsync(response.notification.request.identifier).catch(() => undefined);

/**
 * „Snooze”: aceeași notificare peste 30 de minute, cu un mesaj amuzant deasupra
 * (altul la fiecare amânare).
 */
async function snooze(response: Notifications.NotificationResponse) {
  const { title, body, data = {} } = response.notification.request.content;
  const date = data.date;
  if (typeof date !== 'string') return;
  const lang: Lang = data.lang === 'en' ? 'en' : 'ro';
  const baseBody = typeof data.baseBody === 'string' ? data.baseBody : (body ?? '');
  const types = (Array.isArray(data.types) ? data.types : []).filter((x): x is WasteType =>
    ['residual', 'plastic', 'paper', 'glass'].includes(String(x)),
  );
  // Un mesaj care pomenește alt sac decât cel din notificare nu apare.
  const funny = funnyLine(lang, types);
  await dismiss(response);
  await Notifications.scheduleNotificationAsync({
    identifier: snoozeId(date),
    content: {
      title: title ?? '',
      body: funny ? `😄 ${funny}
${baseBody}` : baseBody,
      data: { ...data, baseBody },
      categoryIdentifier: REMINDER_CATEGORY,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: SNOOZE_MINUTES * 60,
      channelId: CHANNEL_ID,
    },
  });
}

/**
 * În sarcina din fundal, Android trimite datele notificării ca text JSON (`dataString`),
 * nu ca obiect `data` (pe care îl primesc doar listenerele din aplicație).
 */
function withParsedData(response: Notifications.NotificationResponse): Notifications.NotificationResponse {
  const content = response.notification?.request?.content as
    | (Notifications.NotificationContent & { dataString?: string })
    | undefined;
  if (!content || (content.data && Object.keys(content.data).length) || typeof content.dataString !== 'string') {
    return response;
  }
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(content.dataString);
  } catch {
    // date corupte – butonul nu face nimic
  }
  return {
    ...response,
    notification: {
      ...response.notification,
      request: { ...response.notification.request, content: { ...content, data } },
    },
  };
}

// Butoanele apăsate cu aplicația în fundal sau închisă (doar Android): fără să deschidă aplicația.
TaskManager.defineTask<Notifications.NotificationTaskPayload>(ACTION_TASK, async ({ data }) => {
  if (!data || !('actionIdentifier' in data)) return Notifications.BackgroundNotificationTaskResult.NoData;
  const response = withParsedData(data as unknown as Notifications.NotificationResponse);
  const date = response.notification?.request?.content?.data?.date;
  const isTest = response.notification?.request?.content?.data?.test === true;
  try {
    if (response.actionIdentifier === ACTION_DONE && typeof date === 'string') {
      // „Da” pe notificarea de test doar o închide – nu bifează ziua adevărată.
      if (isTest) await dismiss(response);
      else {
        await storeDoneDate(date);
        await clearRemindersFor(date);
      }
    } else if (response.actionIdentifier === ACTION_SNOOZE) {
      await snooze(response);
    }
    return Notifications.BackgroundNotificationTaskResult.NewData;
  } catch {
    return Notifications.BackgroundNotificationTaskResult.Failed;
  }
});

/** Se apelează la pornire (din `index.ts`), ca butoanele să meargă și cu aplicația închisă. */
export function registerNotificationActions() {
  if (Platform.OS !== 'android') return;
  Notifications.registerTaskAsync(ACTION_TASK).catch(() => undefined);
}

/**
 * Ascultă butoanele „Da” / „Snooze” și notificarea „Versiune nouă” cu aplicația deschisă
 * (sau pornită de ele). Returnează funcția de dezabonare.
 */
export function listenForNotificationTaps(onDone: (date: DateKey) => void): () => void {
  const handle = (response: Notifications.NotificationResponse | null) => {
    if (!response) return;
    const data = response.notification.request.content.data ?? {};
    if (response.actionIdentifier === ACTION_DONE) {
      if (typeof data.date === 'string' && data.test !== true) {
        onDone(data.date);
        clearRemindersFor(data.date).catch(() => undefined);
      }
    } else if (response.actionIdentifier === ACTION_SNOOZE) {
      snooze(response).catch(() => undefined);
    } else if (typeof data.url === 'string' && data.url.startsWith('https://')) {
      // Notificarea „Versiune nouă disponibilă” deschide pagina de descărcare.
      Linking.openURL(data.url).catch(() => undefined);
    } else {
      return;
    }
    dismiss(response);
    Notifications.clearLastNotificationResponseAsync?.().catch(() => undefined);
  };
  Notifications.getLastNotificationResponseAsync().then(handle).catch(() => undefined);
  const sub = Notifications.addNotificationResponseReceivedListener(handle);
  return () => sub.remove();
}
