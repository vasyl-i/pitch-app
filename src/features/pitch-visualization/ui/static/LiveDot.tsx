import { Circle, Group, Text as SkiaText, useFont } from '@shopify/react-native-skia';
import { useDerivedValue, useSharedValue, type DerivedValue, type SharedValue } from 'react-native-reanimated';
import { palette } from '@/shared/theme';
import { useCanvasFont } from '@/shared/ui';

/** the live pitch as shared values, read on the UI thread — no re-render per pitch */
export interface LivePitchValues {
  /** raw sung pitch; NaN while silent */
  midi: SharedValue<number>;
  /** the deviation's colour band */
  color: SharedValue<string>;
  /** the steadied note's name */
  noteText: SharedValue<string>;
  /** the note name's colour; the accent when absent */
  labelColor?: SharedValue<string>;
  /**
   * A short nudge shown under the dot ("Go a bit higher"); '' for none.
   * `variants` lists every text it can take, so each is measured (and its
   * font picked) once, off the UI thread.
   */
  tip?: { text: SharedValue<string>; variants: readonly string[] };
}

const NO_VARIANTS: readonly string[] = [];
/** the tip sits under the dot, starting just left of it: its baseline's offset from the dot's centre */
const TIP_OFFSET_X = -12;
const TIP_OFFSET_Y = 42;
const TIP_FONT_SIZE = 16;

/**
 * The glowing dot at the live pitch, its note name and an optional tip under
 * it in the dot's own colour, entirely on the UI thread: height and colour follow the live values,
 * and it rides the playhead's transform across — so a pitch update costs no
 * React render and the dot glides at 60 fps. Hidden while silent.
 */
export function LiveDot({ live, transform, H, midCenter, semiH }: {
  live: LivePitchValues;
  /** the playhead's translateX */
  transform: DerivedValue<{ translateX: number }[]>;
  H: number;
  /** the pitch at the canvas's vertical centre; a shared value when the view follows the voice */
  midCenter: number | SharedValue<number>;
  semiH: number;
}) {
  const y = useDerivedValue(() => {
    const m = live.midi.value;
    const centre = typeof midCenter === 'number' ? midCenter : midCenter.value;
    return Number.isNaN(m) ? -1000 : H / 2 - (m - centre) * semiH;
  }, [H, midCenter, semiH]);
  const opacity = useDerivedValue(() => (Number.isNaN(live.midi.value) ? 0 : 1));
  const labelY = useDerivedValue(() => y.value + 5);
  const font = useFont(require('../../../../../assets/fonts/Satoshi-Medium.ttf'), 16);

  // the tip: one font able to draw every variant (Cyrillic needs the fallback face)
  const noTip = useSharedValue('');
  const tip = live.tip?.text ?? noTip;
  const variants = live.tip?.variants ?? NO_VARIANTS;
  const { fontFor } = useCanvasFont(require('../../../../../assets/fonts/Satoshi-Medium.ttf'), TIP_FONT_SIZE, '500');
  const tipFont = variants.length ? fontFor(variants.join('')) : null;
  const tipY = useDerivedValue(() => y.value + TIP_OFFSET_Y);

  return (
    <Group transform={transform} opacity={opacity}>
      <Circle cx={0} cy={y} r={26} color={live.color} opacity={0.05} />
      <Circle cx={0} cy={y} r={20} color={live.color} opacity={0.08} />
      <Circle cx={0} cy={y} r={15} color={live.color} opacity={0.15} />
      <Circle cx={0} cy={y} r={10} color={live.color} opacity={0.85} />
      <Circle cx={0} cy={y} r={7.5} color={live.color} opacity={0.5} />
      <Circle cx={0} cy={y} r={7.5} color={palette.white} opacity={0.5} />
      <Circle cx={0} cy={y} r={5} color={palette.white} opacity={0.95} />
      {font && <SkiaText x={16} y={labelY} text={live.noteText} font={font} color={live.labelColor ?? palette.accent} />}
      {tipFont && <SkiaText x={TIP_OFFSET_X} y={tipY} text={tip} font={tipFont} color={live.color} />}
    </Group>
  );
}
