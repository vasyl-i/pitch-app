import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import ScoresCat from '../../../assets/svg/cats/ScoresCat';
import { spacing } from '@/shared/theme';
import { COMPACT_SCREEN } from './ScoreBoard';

/** the drawing's artboard: the cat peeks over a board in its lower part */
const ART_W = 300;
const ART_H = 285.079;
/** the board's face as fractions of the artboard (its top edge sits at y≈124) */
const FACE = { top: 0.47, bottom: 0.06, side: 0.12 };

/**
 * The results cat holding up its board, the result written on the board
 * (children, centred). Sized for the screen by default, or to `width`.
 */
export function CatScoreBoard({ width, children }: PropsWithChildren<{ width?: number }>) {
  const w = width ?? (COMPACT_SCREEN ? 230 : 280);
  const h = (w * ART_H) / ART_W;
  return (
    <View style={{ width: w, height: h }}>
      <ScoresCat width={w} height={h} viewBox={`0 0 ${ART_W} ${ART_H}`} />
      <View style={[styles.face, { top: h * FACE.top, bottom: h * FACE.bottom, left: w * FACE.side, right: w * FACE.side }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { position: 'absolute', justifyContent: 'center', alignItems: 'center', gap: spacing.xs },
});
