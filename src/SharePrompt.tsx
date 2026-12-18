import { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { track } from './analytics';
import { PLAY_URL } from './config';
import { Lang, reminderSummary, strings } from './i18n';
import { ReminderTimes } from './settings';
import { Theme } from './theme';
import { shareMessage } from './viral';

interface Props {
  visible: boolean;
  theme: Theme;
  lang: Lang;
  times: ReminderTimes;
  onClose: () => void;
  /** „setup”: după primele mementouri; „done”: după a 3-a bifare „Am scos-o”. */
  variant?: 'setup' | 'done';
  /** Mesajul trimis; implicit cel general. */
  message?: string;
}

/** Apare o singură dată pentru fiecare variantă. */
export default function SharePrompt({ visible, theme, lang, times, onClose, variant = 'setup', message }: Props) {
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const s = strings(lang);
  const done = variant === 'done';

  const onShare = async () => {
    onClose();
    await shareMessage(message ?? s.shareAppMessage(PLAY_URL), done ? 'done_prompt' : 'prompt');
  };

  const onLater = () => {
    onClose();
    track('share_prompt_dismissed');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onLater}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <Text style={styles.emoji}>{done ? '🗑️' : '🏘️'}</Text>
          <Text style={styles.title}>{done ? s.shareDoneTitle : s.sharePromptTitle}</Text>
          <Text style={styles.text}>{done ? s.shareDoneText : s.sharePromptText(reminderSummary(lang, times))}</Text>
          <Pressable onPress={onShare} style={({ pressed }) => [styles.primary, pressed && { opacity: 0.85 }]}>
            <Text style={styles.primaryText}>📤  {s.sharePromptShare}</Text>
          </Pressable>
          <Pressable onPress={onLater} style={styles.secondary} hitSlop={8}>
            <Text style={styles.secondaryText}>{s.later}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
    dialog: { backgroundColor: t.surface, borderRadius: 28, padding: 24, alignItems: 'center' },
    emoji: { fontSize: 44 },
    title: { fontSize: 22, fontWeight: '800', color: t.text, marginTop: 8, textAlign: 'center' },
    text: { fontSize: 15, color: t.textMuted, marginTop: 8, textAlign: 'center', lineHeight: 21 },
    primary: {
      backgroundColor: t.primary,
      borderRadius: 16,
      paddingVertical: 14,
      alignSelf: 'stretch',
      alignItems: 'center',
      marginTop: 20,
    },
    primaryText: { fontSize: 16, fontWeight: '700', color: t.onPrimary },
    secondary: { paddingVertical: 12, marginTop: 4 },
    secondaryText: { fontSize: 15, fontWeight: '600', color: t.textMuted },
  });
}
