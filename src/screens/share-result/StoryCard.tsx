import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { AppText, CatScoreBoard } from '@/shared/ui';
import { gradient, palette, radii, spacing, whiteAlpha } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';

/** the card's own size, in points: 9:16, an Instagram story. At 3× it snapshots to 1080 × 1920 */
export const STORY_W = 360;
export const STORY_H = 640;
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
    <View ref={ref} collapsable={false} style={styles.card}>
      <Backdrop />

      <View style={styles.top}>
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

/**
 * The app's backdrop (see AppBackground) in SVG: the same elliptical burst
 * from above the top edge, lime through violet into the dark.
 */
function Backdrop() {
  const [inner, middle, outer] = gradient.screenBg;
  return (
    <Svg style={StyleSheet.absoluteFill} width={STORY_W} height={STORY_H}>
      <Defs>
        <RadialGradient id="bg" cx="0.5" cy="-0.8" rx="1" ry="1.44" fx="0.5" fy="-0.8" gradientUnits="objectBoundingBox">
          <Stop offset="0" stopColor={inner} />
          <Stop offset="0.3125" stopColor={middle} />
          <Stop offset="1" stopColor={outer} />
        </RadialGradient>
      </Defs>
      <Rect width={STORY_W} height={STORY_H} fill={palette.background} />
      <Rect width={STORY_W} height={STORY_H} fill="url(#bg)" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  // story safe zones: the app's own header and reply bar cover the top and bottom ~8%
  card: {
    width: STORY_W,
    height: STORY_H,
    paddingHorizontal: 28,
    paddingTop: 44,
    paddingBottom: 52,
    justifyContent: 'space-between',
    backgroundColor: palette.background,
    overflow: 'hidden',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  exercise: { gap: 2 },
  score: { alignItems: 'center' },
  yourScore: { marginBottom: spacing.sm },
  tiles: { flexDirection: 'row', gap: spacing.sm },
  tile: { flex: 1, gap: 2, padding: spacing.md, borderRadius: radii.md, backgroundColor: whiteAlpha(0.06) },
});
