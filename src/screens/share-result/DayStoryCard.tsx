import { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/shared/ui';
import { palette } from '@/shared/theme';
import { DaySummary, type DayNumbers } from '../session/complete/DaySummary';
import { StoryBackdrop, storyStyles } from './StoryBackdrop';

/**
 * Today's practice as a story-shaped card: the practice-complete screen
 * without its buttons, under the app's name. Plain native views and SVG (no
 * Skia, no blur) so the snapshot matches the preview on both platforms.
 * Carries only the day's numbers — never audio.
 */
export const DayStoryCard = forwardRef<View, { day: DayNumbers }>(function DayStoryCard({ day }, ref) {
  return (
    <View ref={ref} collapsable={false} style={[storyStyles.card, styles.card]}>
      <StoryBackdrop />
      <AppText variant="heading" weight="bold" color={palette.accent} gradient={false} center>
        {/* rules-ok: the app's name, never translated */}
        PitchGym
      </AppText>
      <View style={styles.summary}>
        <DaySummary day={day} flat />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  // the screen's own side margins, so the tiles have its room
  card: { paddingHorizontal: 16 },
  summary: { flex: 1, justifyContent: 'center' },
});
