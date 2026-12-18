import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PLAY_URL } from './config';
import { POINTS, RANK_EMOJI, RANK_POINTS, STREAK_LENGTH, rankOf } from './game';
import { Lang, strings } from './i18n';
import { Theme } from './theme';
import { shareMessage } from './viral';

type Props = { theme: Theme; lang: Lang };

/** Cardul de sub „Următoarea ridicare”: rang, puncte, serie, progres. */
export function GameCard({ theme: t, lang, points, streak, onOpen }: Props & { points: number; streak: number; onOpen: () => void }) {
  const s = strings(lang);
  const rank = rankOf(points);
  const next = RANK_POINTS[rank + 1];
  const progress = next ? (points - RANK_POINTS[rank]) / (next - RANK_POINTS[rank]) : 1;
  return (
    <Pressable style={[styles.card, { backgroundColor: t.surface, borderWidth: 1, borderColor: t.primaryContainer }]} onPress={onOpen} accessibilityRole="button">
      <View style={styles.line}>
        <Text style={[styles.bold, { color: t.text, flex: 1 }]}>
          {RANK_EMOJI[rank]} {s.ranks[rank]}
        </Text>
        <Text style={{ color: t.primary, fontWeight: '600' }}>🔥 {s.gameStreak(streak)}</Text>
      </View>
      <View style={[styles.bar, { backgroundColor: t.primaryContainer }]}>
        <View style={[styles.barFill, { backgroundColor: t.primary, width: `${Math.round(progress * 100)}%` }]} />
      </View>
      <View style={styles.line}>
        <Text style={[styles.small, { color: t.textMuted, flex: 1 }]}>
          {s.gamePoints(points)}
          {next ? ` · ${s.gameToNext(next - points, s.ranks[rank + 1])}` : ''}
        </Text>
        <Text style={[styles.small, { color: t.primary, fontWeight: '700' }]}>{s.gameMine} ›</Text>
      </View>
    </Pressable>
  );
}

/** „Jocul meu”: puncte, reguli și scara rangurilor. */
export function GameModal({ theme: t, lang, points, streak, visible, onClose }: Props & { points: number; streak: number; visible: boolean; onClose: () => void }) {
  const s = strings(lang);
  const insets = useSafeAreaInsets();
  const rank = rankOf(points);
  const rules: [string, number][] = [
    [s.ruleEarly, POINTS.early],
    [s.ruleSameDay, POINTS.sameDay],
    [s.ruleStreak(STREAK_LENGTH), POINTS.streak],
    [s.ruleMonth, POINTS.month],
    [s.ruleShare, POINTS.share],
  ];
  const card = [styles.card, { backgroundColor: t.surface }];
  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <ScrollView
        style={{ backgroundColor: t.background }}
        contentContainerStyle={{ padding: 16, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24, gap: 12 }}
      >
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
          <Text style={[styles.title, { color: t.text }]}>‹ {s.gameMine}</Text>
        </Pressable>
        <View style={[card, { alignItems: 'center' }]}>
          <Text style={{ fontSize: 44 }}>{RANK_EMOJI[rank]}</Text>
          <Text style={[styles.bold, { color: t.text }]}>{s.ranks[rank]}</Text>
          <Text style={{ fontSize: 28, fontWeight: '800', color: t.primary }}>{s.gamePoints(points)}</Text>
          <Text style={[styles.small, { color: t.textMuted }]}>
            🔥 {s.gameStreak(streak)} · {s.gameStreakNext(STREAK_LENGTH - (streak % STREAK_LENGTH), POINTS.streak)}
          </Text>
        </View>
        <View style={card}>
          <Text style={[styles.bold, { color: t.text }]}>{s.gameHow}</Text>
          {rules.map(([label, value]) => (
            <View key={label} style={[styles.line, styles.ruleRow]}>
              <Text style={{ color: t.text, flex: 1 }}>{label}</Text>
              <Text style={{ color: t.primary }}>+{value}</Text>
            </View>
          ))}
        </View>
        <View style={card}>
          <Text style={[styles.bold, { color: t.text }]}>{s.gameRanks}</Text>
          {RANK_POINTS.map((p, i) => i)
            .reverse()
            .map((i) => (
              <View key={i} style={[styles.line, styles.ruleRow, i > rank && { opacity: 0.45 }]}>
                <Text style={{ color: i === rank ? t.primary : t.text, flex: 1, fontWeight: i === rank ? '700' : '400' }}>
                  {RANK_EMOJI[i]} {s.ranks[i]}
                </Text>
                <Text style={{ color: t.textMuted }}>{RANK_POINTS[i]}</Text>
              </View>
            ))}
        </View>
      </ScrollView>
    </Modal>
  );
}

/** Diploma: apare o singură dată la fiecare rang nou. */
export function Diploma({ theme: t, lang, rank, visible, onClose }: Props & { rank: number; visible: boolean; onClose: () => void }) {
  const s = strings(lang);
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, styles.diploma, { backgroundColor: t.surface, borderColor: t.primary }]}>
          <Text style={{ fontSize: 64 }}>🏆</Text>
          <Text style={[styles.small, { color: t.textMuted }]}>{s.diploma}</Text>
          <Text style={[styles.title, { color: t.text, textAlign: 'center' }]}>{s.ranks[rank]}</Text>
          <Text style={{ color: t.text, textAlign: 'center' }}>{s.diplomaText(RANK_POINTS[rank])}</Text>
          <Pressable
            style={[styles.button, { backgroundColor: t.primaryContainer }]}
            onPress={() => {
              shareMessage(s.diplomaShare(s.ranks[rank], PLAY_URL), 'diploma').then(onClose);
            }}
            accessibilityRole="button"
          >
            <Text style={[styles.bold, { color: t.text }]}>📤 {s.diplomaButton}</Text>
          </Pressable>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
            <Text style={{ color: t.primary }}>{s.close}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, padding: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruleRow: { paddingTop: 10 },
  bold: { fontSize: 16, fontWeight: '700' },
  small: { fontSize: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  bar: { height: 10, borderRadius: 5, marginVertical: 10, overflow: 'hidden' },
  barFill: { height: 10 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 24 },
  diploma: { alignItems: 'center', gap: 10, borderWidth: 2 },
  button: { alignSelf: 'stretch', borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 6 },
});
