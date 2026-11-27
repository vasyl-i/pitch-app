import { Image, StyleSheet, View } from 'react-native';
import { AppText, COMPACT_SCREEN, NoteIcon, RhythmIcon, StarIcon, StatTile } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { formatNumber, useTranslation } from '@/shared/i18n';

export interface DayNumbers {
  /** lesson steps done today */
  steps: number;
  /** 0–100, null when nothing was sung */
  pitchAccuracy: number | null;
  perfectNotes: number;
  /** 0–100, null when no piano-roll exercise was sung */
  rhythm: number | null;
}

const percent = (value: number | null) => (value === null ? '—' : `${value}%`);

/**
 * The win: the popper, "You did it!" and today's three numbers. Shared by the
 * practice-complete screen and the story image of it. `flat` is for the image:
 * no gradient text (a mask view, which a snapshot can miss), and tighter tiles
 * for its narrower frame.
 */
export function DaySummary({ day, flat = false }: { day: DayNumbers; flat?: boolean }) {
  const { t } = useTranslation();
  const tile = flat ? styles.flatTile : undefined;
  return (
    <View style={styles.summary}>
      <Image source={require('../../../../assets/practice-complete.png')} />
      <AppText variant="headline" center gradient={flat ? false : undefined} style={{ marginTop: spacing.sm }}>
        {t('session.complete.title')}
      </AppText>
      <AppText variant="label" weight="regular" center gradient={!flat} style={[styles.subtitle, flat && styles.flatSubtitle]}>
        {t('session.complete.subtitle', { count: day.steps })}
      </AppText>
      <View style={styles.tiles}>
        <StatTile icon={<NoteIcon />} value={percent(day.pitchAccuracy)} label={t('progress.stats.pitchAccuracy')} style={tile} />
        <StatTile icon={<StarIcon />} value={formatNumber(day.perfectNotes)} label={t('progress.stats.perfectNotes')} style={tile} />
        <StatTile icon={<RhythmIcon />} value={percent(day.rhythm)} label={t('progress.stats.rhythm')} style={tile} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { width: '100%', alignItems: 'center' },
  subtitle: { marginTop: spacing.sm, paddingHorizontal: COMPACT_SCREEN ? 0 : spacing.xl },
  flatSubtitle: { paddingHorizontal: spacing.sm },
  tiles: { flexDirection: 'row', alignSelf: 'stretch', gap: 10, marginTop: spacing.xl },
  flatTile: { paddingHorizontal: 14 },
});
