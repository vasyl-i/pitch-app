import { StyleSheet, View } from 'react-native';
import CloseIcon from '../../../assets/svg/CloseIcon';
import type { SingingLevel } from '@/features/learning';
import { AppText, Button, CatScoreBoard, CircleIconButton } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { translatedRecord, useTranslation } from '@/shared/i18n';

const LEVEL_NAMES = translatedRecord<SingingLevel>({
  newbie: 'staff.level.newbie',
  'rising-star': 'staff.level.risingStar',
  headliner: 'staff.level.headliner',
});

const LEVEL_LINES = translatedRecord<SingingLevel>({
  newbie: 'staff.level.newbieLine',
  'rising-star': 'staff.level.risingStarLine',
  headliner: 'staff.level.headlinerLine',
});

/**
 * The end of a not-sure singer's first day: instead of the last exercise's
 * score, the level the whole day showed, on the cat's board. Saving it
 * builds their weekly plan; trying again sings the last exercise once more.
 */
export function LevelResultCard({ level, title, meta, onSave, onTryAgain, onClose }: {
  level: SingingLevel;
  /** the exercise's name, and its "Warm-up · 1 min · Easy" line */
  title: string;
  meta: string;
  onSave: () => void;
  onTryAgain: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.fill}>
      <View style={styles.header}>
        <CircleIconButton label={t('common.close')} onPress={onClose} icon={<CloseIcon width={12} height={12} viewBox="0 0 9 9" />} />
        <View style={styles.heading}>
          <AppText variant="small" color={palette.textFaint} numberOfLines={1}>
            {meta}
          </AppText>
          <AppText variant="label" numberOfLines={1}>
            {title}
          </AppText>
        </View>
      </View>

      <View style={styles.result}>
        <AppText variant="body" color={palette.textSecondaryElevated} style={styles.label}>
          {t('staff.summary.yourScore')}
        </AppText>
        <CatScoreBoard>
          <AppText variant="headline" color={palette.accent} center numberOfLines={1} adjustsFontSizeToFit>
            {LEVEL_NAMES[level]}
          </AppText>
          <AppText variant="caption" color={palette.textSecondaryElevated} center style={styles.line}>
            {LEVEL_LINES[level]}
          </AppText>
        </CatScoreBoard>
      </View>

      <View style={styles.actions}>
        <Button title={t('staff.level.save')} onPress={onSave} />
        <Button title={t('common.tryAgain')} variant="ghost" onPress={onTryAgain} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heading: { flex: 1, gap: 2 },
  result: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  label: { marginBottom: spacing.xl },
  // narrow enough that the line wraps inside the board rather than running edge to edge
  line: { maxWidth: 200, alignSelf: 'center' },
  actions: { paddingBottom: spacing.xl, gap: 20 },
});
