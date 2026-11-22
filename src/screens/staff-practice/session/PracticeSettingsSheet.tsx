import { ScrollView, StyleSheet } from 'react-native';
import { DirectionChips, SpeedChips, type ScaleDirection, type SpeedLevel } from '@/features/staff-practice';
import { AppText, BottomSheet } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

/**
 * The gear's sheet: the tempo (and a library scale's direction). A new tempo
 * restarts the run at it (see useStaffSession).
 */
export function PracticeSettingsSheet({ visible, onClose, bpm, levels, rate, onRate, premium, onLocked, direction, onDirection }: {
  visible: boolean;
  onClose: () => void;
  bpm: number;
  levels: readonly SpeedLevel[];
  rate: SpeedLevel;
  onRate: (level: SpeedLevel) => void;
  premium: boolean;
  onLocked: () => void;
  direction: ScaleDirection | null;
  onDirection: (d: ScaleDirection) => void;
}) {
  const { t } = useTranslation();
  return (
    <BottomSheet visible={visible} title={t('staff.settings')} onClose={onClose}>
      {/* the unit once, so the chips can be bare numbers and the row fits a narrow phone */}
      <AppText variant="caption" style={styles.caption}>
        {t('exercises.speedCaption')}
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
        <SpeedChips
          bpm={bpm}
          levels={levels}
          value={rate}
          premium={premium}
          onChange={(level) => level !== rate && onRate(level)}
          onLocked={() => {
            onClose();
            onLocked();
          }}
          compact
          style={styles.noWrap}
        />
      </ScrollView>
      {direction && <DirectionChips value={direction} onChange={onDirection} style={styles.direction} />}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  caption: { marginBottom: spacing.sm },
  row: { flexGrow: 0 },
  noWrap: { flexWrap: 'nowrap' },
  direction: { marginTop: spacing.lg },
});
