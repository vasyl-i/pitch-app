import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PremiumBadge } from '@/features/subscription';
import { AppText } from '@/shared/ui';
import { palette, spacing, whiteAlpha } from '@/shared/theme';
import { SectionCat } from './SectionCat';

const CAT_SIZE = 56;

/**
 * A library section: its cat, name and tagline, badged when the whole section
 * is Premium. Tapping it opens or closes the section.
 */
export const SectionHeader = memo(function SectionHeader({ id, label, tagline, locked, open, onToggle }: {
  id: string;
  label: string;
  tagline?: string;
  locked: boolean;
  open: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => onToggle(id)}
      style={({ pressed }) => [styles.block, !open && styles.closed, pressed && styles.pressed]}
    >
      <SectionCat section={id} size={CAT_SIZE} />
      <View style={styles.text}>
        <View style={styles.titleRow}>
          <AppText variant="subtitle" weight="medium" numberOfLines={1} style={styles.label}>
            {label}
          </AppText>
          {locked && <PremiumBadge locked />}
        </View>
        {!!tagline && (
          <AppText variant="small" color={palette.textFaint} numberOfLines={2} style={styles.tagline}>
            {tagline}
          </AppText>
        )}
      </View>
      <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={palette.textFaint} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  block: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  // open, its rows carry the dividers
  closed: { borderBottomWidth: 1, borderBottomColor: whiteAlpha(0.08) },
  pressed: { opacity: 0.7 },
  text: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { flexShrink: 1 },
  tagline: { marginTop: spacing.xs },
});
