/**
 * The shareable progress card: a preview of exactly what will be shared, and
 * one button that hands it to the system share sheet.
 *
 * The card is plain opaque views (no blur) so the snapshot looks the same on
 * both platforms. It carries only the day's numbers — never audio, never
 * anything measured about the voice.
 */
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { AppText, Button } from '@/shared/ui';
import { blackAlpha, palette, radii, spacing, whiteAlpha } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';
import { shareViewAsImage } from '@/shared/lib/shareImage';

interface ShareCardModalProps {
  visible: boolean;
  onClose: () => void;
  streak: number;
  /** today's practice time, already formatted */
  time: string;
  exerciseCount: number;
}

export function ShareCardModal({ visible, onClose, streak, time, exerciseCount }: ShareCardModalProps) {
  const { t } = useTranslation();
  const cardRef = useRef<View>(null);
  const [sharing, setSharing] = useState(false);

  const share = async () => {
    if (sharing) return;
    setSharing(true);
    const shared = await shareViewAsImage(cardRef, 'pitchgym-progress');
    setSharing(false);
    if (shared) {
      track('share_card_shared', { streak, exercises: exerciseCount });
      onClose();
    } else {
      Toast.show({ type: 'error', text1: t('session.complete.shareFailed') });
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('common.close')}>
        {/* swallow taps on the card and buttons so only the backdrop closes */}
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View ref={cardRef} collapsable={false} style={styles.card}>
            <AppText variant="label" weight="bold" color={palette.accent} gradient={false}>
              PitchGym
            </AppText>

            <View style={styles.hero}>
              <AppText variant="display" weight="black" color={palette.white} gradient={false}>
                {String(streak)}
              </AppText>
              <AppText variant="heading" weight="medium" color={palette.white} gradient={false}>
                {t('session.complete.daysInARow', { count: streak })}
              </AppText>
            </View>

            <View style={styles.stats}>
              <ShareStat value={time} label={t('session.complete.timeToday')} />
              <ShareStat value={String(exerciseCount)} label={t('session.complete.exercises', { count: exerciseCount })} />
            </View>

            <AppText variant="small" color={palette.textSecondary} gradient={false}>
              {t('session.complete.shareTagline')}
            </AppText>
          </View>

          <Button title={t('session.complete.shareAction')} variant="accent" disabled={sharing} onPress={share} />
          <Button title={t('common.close')} variant="transparent" onPress={onClose} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function ShareStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="title" weight="medium" color={palette.white} gradient={false}>
        {value}
      </AppText>
      <AppText variant="small" color={palette.textSecondary} gradient={false}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: blackAlpha(0.72), justifyContent: 'center', paddingHorizontal: spacing.lg },
  sheet: { gap: spacing.md },
  card: {
    backgroundColor: palette.background,
    borderRadius: radii.lg,
    padding: spacing.xxl,
    gap: spacing.xl,
    marginBottom: spacing.md,
  },
  hero: { gap: spacing.xs },
  stats: { flexDirection: 'row', gap: spacing.md },
  stat: { flex: 1, backgroundColor: whiteAlpha(0.06), borderRadius: radii.md, padding: spacing.lg, gap: 2 },
});
