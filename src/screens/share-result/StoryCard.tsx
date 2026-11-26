import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, CatScoreBoard } from '@/shared/ui';
import { palette, radii, spacing, whiteAlpha } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { StoryBackdrop, storyStyles } from './StoryBackdrop';

const BOARD_W = 250;

export interface StoryResult {
  title: string;
  meta: string;
  score: number;
  /** the pitch stat already put into words (or cents, for Premium); on the board with the rhythm */
  pitch: string;
  rhythm: number;
  stability: number;
  notesOnPitch: number;
  notesTotal: number;
  date: string;
}

/**
 * The shareable result as a story-shaped card: the app's backdrop, the
 * exercise, the score on the cat's board and a few numbers. Plain native
 * views and SVG (no Skia, no blur) so the snapshot matches the preview on
 * both platforms. Carries only numbers — never audio.
 */
export const StoryCard = forwardRef<View, { result: StoryResult }>(function StoryCard({ result: r }, ref) {
  const { t } = useTranslation();
  return (
    <View ref={ref} collapsable={false} style={storyStyles.card}>
      <StoryBackdrop />

      <View style={storyStyles.top}>
        <AppText variant="label" weight="bold" color={palette.accent} gradient={false}>
          {/* rules-ok: the app's name, never translated */}
          PitchGym
        </AppText>
        <AppText variant="small" color={palette.textSecondary} gradient={false}>
          {r.date}
        </AppText>
      </View>

      <View style={styles.exercise}>
        <AppText variant="small" color={palette.textFaint} gradient={false} numberOfLines={1}>
          {r.meta}
        </AppText>
        <AppText variant="heading" weight="bold" gradient={false} numberOfLines={2}>
          {r.title}
        </AppText>
      </View>

      <View style={styles.score}>
        <AppText variant="body" color={palette.textSecondaryElevated} gradient={false} style={styles.yourScore}>
          {t('staff.summary.yourScore')}
        </AppText>
        <CatScoreBoard width={BOARD_W}>
          <AppText variant="score" color={palette.accent} gradient={false}>{`${r.score}%`}</AppText>
          <AppText variant="caption" color={palette.textSecondaryElevated} gradient={false} center>
            {`${r.pitch}  ·  ${t('staff.summary.metaRhythm', { rhythm: r.rhythm })}`}
          </AppText>
        </CatScoreBoard>
      </View>

      <View style={styles.tiles}>
        <Tile label={t('staff.share.stability')} value={t('staff.share.percent', { value: r.stability })} />
        <Tile label={t('staff.share.notes')} value={t('staff.share.notesValue', { sung: r.notesOnPitch, total: r.notesTotal })} />
      </View>

      <AppText variant="small" color={palette.textSecondary} gradient={false} center>
        {t('staff.share.tagline')}
      </AppText>
    </View>
  );
});

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <AppText variant="caption" color={palette.textSecondary} gradient={false} numberOfLines={1}>
        {label}
      </AppText>
      <AppText variant="label" weight="bold" gradient={false} numberOfLines={1}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  exercise: { gap: 2 },
  score: { alignItems: 'center' },
  yourScore: { marginBottom: spacing.sm },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, gap: 2, padding: spacing.md, borderRadius: radii.md, backgroundColor: whiteAlpha(0.06) },
});
