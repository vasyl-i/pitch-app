import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppText, IconBubble } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { SoftCard } from './SoftCard';

/** above the first day's exercises: finishing them is what builds the weekly plan */
export function FirstDayBanner({ style }: { style?: StyleProp<ViewStyle> }) {
  const { t } = useTranslation();
  return (
    <SoftCard style={[styles.card, style]}>
      <IconBubble name="calendar-outline" size={36} iconSize={16} />
      <View style={styles.text}>
        <AppText variant="small" weight="medium" color={palette.textPrimary}>
          {t('home.firstDay.title')}
        </AppText>
        <AppText variant="caption" color={palette.textSecondary}>
          {t('home.firstDay.subtitle')}
        </AppText>
      </View>
    </SoftCard>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  text: { flex: 1, gap: 2 },
});
