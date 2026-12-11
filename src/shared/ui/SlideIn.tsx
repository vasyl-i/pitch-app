import { useEffect, type PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const OFFSET = 25;
const DURATION = 300;

/**
 * Fade + slide in once on mount, like Reanimated's `FadeInRight` / `FadeInDown`.
 *
 * Driven by a shared value rather than an `entering` layout animation: on
 * Android (seen on a moto g05) layout animations sometimes froze part-way,
 * leaving rows shifted off the right edge for good. A timing on a shared value
 * always runs to its end value.
 */
export function SlideIn({ from = 'right', delay = 0, style, children }: PropsWithChildren<{
  from?: 'right' | 'bottom';
  delay?: number;
  style?: StyleProp<ViewStyle>;
}>) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = withDelay(delay, withTiming(1, { duration: DURATION, easing: Easing.out(Easing.cubic) }));
    // once, on mount: a later delay change must not replay the entrance
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animated = useAnimatedStyle(() => {
    const shift = (1 - progress.value) * OFFSET;
    return {
      opacity: progress.value,
      transform: from === 'right' ? [{ translateX: shift }] : [{ translateY: shift }],
    };
  });

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
