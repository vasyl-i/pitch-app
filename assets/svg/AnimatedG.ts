import type { ComponentType } from 'react';
import type { ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { G, type GProps } from 'react-native-svg';

/**
 * An animatable SVG group. react-native-svg's `GProps` doesn't declare
 * `style`, yet a Reanimated style transform on a `G` works at runtime (every
 * mic illustration relies on it), so the prop is declared here once instead
 * of every illustration fighting the types.
 */
type StyledGProps = GProps & { style?: ViewStyle };

export const AnimatedG = Animated.createAnimatedComponent(G as unknown as ComponentType<StyledGProps>);
