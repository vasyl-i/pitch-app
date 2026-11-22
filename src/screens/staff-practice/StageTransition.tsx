import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { AppText } from '@/shared/ui';
import { spacing } from '@/shared/theme';

const EASE_IN = { duration: 320, easing: Easing.out(Easing.quad) };

/**
 * A stage's announcement card: "Listen to the example" before the preview,
 * "Now it's your turn!" between the preview and the unaided attempt.
 *
 * Deliberately not interactive: the run continues on its own timer, so there
 * is no button to hunt for and no way to stall — the point is that the singer
 * goes into the next stage with the melody still fresh. This is only the
 * card; the timing lives in `runController` and the preview's lead-in.
 */
export function StageTransition({ title, body }: { title: string; body: string }) {
  const opacity = useSharedValue(0);
  const lift = useSharedValue(12);

  useEffect(() => {
    opacity.value = withTiming(1, EASE_IN);
    lift.value = withTiming(0, EASE_IN);
  }, [opacity, lift]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: lift.value }] }));

  return (
    <View style={styles.center}>
      <Animated.View style={style}>
        <AppText variant="title" center style={styles.title}>
          {title}
        </AppText>
        <AppText variant="body" center>
          {body}
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxl },
  title: { marginBottom: spacing.sm },
});
