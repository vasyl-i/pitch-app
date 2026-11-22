import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PremiumBadge } from '@/features/subscription';
import { AppText } from '@/shared/ui';
import { palette, spacing, whiteAlpha } from '@/shared/theme';
import { formatNumber } from '@/shared/i18n';

/**
 * A library section's name and tagline, badged when the whole section is
 * Premium. Tapping it opens or closes the section; the row count and a
 * chevron sit on the right.
 */
export const SectionHeader = memo(function SectionHeader({ id, label, tagline, locked, count, open, onToggle }: {
  id: string;
  label: string;
  tagline?: string;
  locked: boolean;
  count: number;
  open: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => onToggle(id)}
      style={({ pressed }) => [styles.block, open && styles.blockOpen, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <AppText variant="subtitle" weight="bold" numberOfLines={1} style={styles.label}>
            {label}
          </AppText>
          {locked && <PremiumBadge locked />}
        </View>
        {!!tagline && (
          <AppText variant="small" color={palette.textFaint} numberOfLines={open ? undefined : 1} style={styles.tagline}>
            {tagline}
          </AppText>
        )}
      </View>
      <AppText variant="small" color={palette.textFaint}>
        {formatNumber(count)}
      </AppText>
      <Ionicons
        name="chevron-down"
        size={18}
        color={palette.textFaint}
        style={open ? styles.chevronOpen : undefined}
      />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  block: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: whiteAlpha(0.08),
  },
  blockOpen: { marginTop: spacing.sm },
  pressed: { opacity: 0.7 },
  text: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { flexShrink: 1 },
  tagline: { marginTop: spacing.xs },
  chevronOpen: { transform: [{ rotate: '180deg' }] },
});
