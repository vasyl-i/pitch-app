import { StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { gradient, palette } from '@/shared/theme';

/** a story card's own size, in points: 9:16, an Instagram story. At 3× it snapshots to 1080 × 1920 */
export const STORY_W = 360;
export const STORY_H = 640;

/**
 * The app's backdrop (see AppBackground) in SVG: the same elliptical burst
 * from above the top edge, lime through violet into the dark.
 */
export function StoryBackdrop() {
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

/** what every story card shares: the frame (story apps cover its top and bottom ~8% with their own header and reply bar) and the brand row */
export const storyStyles = StyleSheet.create({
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
});
