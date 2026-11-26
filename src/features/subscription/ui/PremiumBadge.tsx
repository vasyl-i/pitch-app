/** The small lime pill that marks a Premium surface: the word, then a lock (or sparkles once unlocked). */
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { palette, radii, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui';

export function PremiumBadge({ label, locked = false }: { label?: string; locked?: boolean }) {
  const { t } = useTranslation();
  return (
    <View style={styles.badge}>
      <AppText variant="tag" color={palette.inkOnAccent2}>
        {label ?? t('subscription.premium')}
      </AppText>
      <Ionicons name={locked ? 'lock-closed' : 'sparkles'} size={8} color={palette.inkOnAccent2} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    backgroundColor: palette.accent,
  },
});
