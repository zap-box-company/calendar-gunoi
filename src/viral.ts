/**
 * Partajarea aplicației: mesaje personalizate pentru vecini și contoare locale
 * (nu pleacă nicăieri; doar ca să putem arăta „Ai trimis aplicația de N ori”).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Share } from 'react-native';
import { track } from './analytics';
import { PLAY_URL } from './config';
import { DateKey, Schedule, toKey } from './data/schedule';
import { recordShare } from './gameStore';
import { Lang, relativeDay, strings } from './i18n';

const KEY_SHARES = 'shareCount';
const KEY_DONE = 'doneCount';
const KEY_DONE_INVITED = 'doneInviteShown';
const DONE_BEFORE_INVITE = 3;

async function readCount(key: string): Promise<number> {
  try {
    const n = Number(await AsyncStorage.getItem(key));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export const getShareCount = () => readCount(KEY_SHARES);

/** Deschide foaia de partajare; numără doar partajările efectuate. Returnează totalul. */
export async function shareMessage(message: string, source: string): Promise<number> {
  track('share_app', { source });
  try {
    const result = await Share.share({ message });
    if (result.action === Share.sharedAction) {
      const next = (await readCount(KEY_SHARES)) + 1;
      await AsyncStorage.setItem(KEY_SHARES, String(next));
      if (source === 'joke') await recordShare(toKey(new Date()));
      return next;
    }
  } catch {
    // utilizatorul a închis foaia sau partajarea nu e disponibilă
  }
  return readCount(KEY_SHARES);
}

/** „Mâine se ridică: Hârtie și Carton (Str. …). Calendarul…: link” – util, nu doar reclamă. */
export function neighbourMessage(lang: Lang, streetName: string, schedule: Schedule, today: DateKey): string {
  const s = strings(lang);
  const next = schedule.nextPickupDay(today);
  if (!next) return s.shareAppMessage(PLAY_URL);
  const [date, pickups] = next;
  const what = pickups.map((p) => s.waste[p.type].title).join(', ');
  return s.shareNextMessage(relativeDay(lang, date, today), what, s.street(streetName), PLAY_URL);
}

/**
 * Se cheamă după fiecare „Am scos-o”. Returnează `true` o singură dată, la a 3-a bifare:
 * atunci aplicația tocmai i-a fost utila omului și invitația nu deranjează.
 */
export async function noteDoneAndMaybeInvite(): Promise<boolean> {
  try {
    const count = (await readCount(KEY_DONE)) + 1;
    await AsyncStorage.setItem(KEY_DONE, String(count));
    if (count < DONE_BEFORE_INVITE) return false;
    if ((await AsyncStorage.getItem(KEY_DONE_INVITED)) === '1') return false;
    await AsyncStorage.setItem(KEY_DONE_INVITED, '1');
    return true;
  } catch {
    return false;
  }
}
