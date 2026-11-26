import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, IconBubble } from '@/shared/ui';
import { palette, radii, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

/**
 * The optional cool-down after the day's finale. Skipping it changes
 * nothing: the day is already complete.
 */
export function CoolDownCard({ title, onPress }: { title: string; onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <IconBubble name="leaf" />
      <View style={styles.text}>
        <AppText variant="label" weight="medium">
          {t('session.complete.coolDownTitle')}
        </AppText>
        <AppText variant="small" color={palette.textSecondary} style={styles.body}>
          {t('session.complete.coolDownBody', { title })}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    marginTop: spacing.xl,
    borderRadius: radii.lg,
    backgroundColor: palette.surface,
  },
  text: { flex: 1 },
  body: { marginTop: spacing.xs },
});
