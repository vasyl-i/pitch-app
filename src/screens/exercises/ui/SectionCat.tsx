import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import { melodyById } from '@/entities/exercise';
import type { Activity } from '@/features/learning';
import { palette } from '@/shared/theme';
import AdvancedScalesCat from '../../../../assets/svg/cats/exercises/AdvancedScalesCat';
import AgilityRunsMelismasCat from '../../../../assets/svg/cats/exercises/AgilityRunsMelismasCat';
import BeltAndMixVoiceCat from '../../../../assets/svg/cats/exercises/BeltAndMixVoiceCat';
import BreathControlCat from '../../../../assets/svg/cats/exercises/BreathControlCat';
import ChromaticExercisesCat from '../../../../assets/svg/cats/exercises/ChromaticExercisesCat';
import CoolDownCat from '../../../../assets/svg/cats/exercises/CoolDownCat';
import HarmonyCat from '../../../../assets/svg/cats/exercises/HarmonyCat';
import IntervalsCat from '../../../../assets/svg/cats/exercises/IntervalsCat';
import JuzzExtendedChordsCat from '../../../../assets/svg/cats/exercises/JuzzExtendedChordsCat';
import LipTrillCat from '../../../../assets/svg/cats/exercises/LipTrillCat';
import ListenAndSingControlCat from '../../../../assets/svg/cats/exercises/ListenAndSingControlCat';
import LongNotesAndBreathCat from '../../../../assets/svg/cats/exercises/LongNotesAndBreathCat';
import MelodiesCat from '../../../../assets/svg/cats/exercises/MelodiesCat';
import ModesCat from '../../../../assets/svg/cats/exercises/ModesCat';
import ScaleArrpegiosAndWarmUpCat from '../../../../assets/svg/cats/exercises/ScaleArrpegiosAndWarmUpCat';

/** the cats are drawn on a 64 × 64 frame and spill past it; the square clips them */
const ART_FRAME = '0 0 64 64';

/** each library section's cat, by section key (a category id, or the breath and ear-drill sections) */
const SECTION_CATS: Partial<Record<string, ComponentType<SvgProps>>> = {
  breath: BreathControlCat,
  'ear-drills': ListenAndSingControlCat,
  sovt: LipTrillCat,
  sustain: LongNotesAndBreathCat,
  warmup: ScaleArrpegiosAndWarmUpCat,
  melody: MelodiesCat,
  cooldown: CoolDownCat,
  modes: ModesCat,
  scales: AdvancedScalesCat,
  jazz: JuzzExtendedChordsCat,
  intervals: IntervalsCat,
  chromatic: ChromaticExercisesCat,
  agility: AgilityRunsMelismasCat,
  belt: BeltAndMixVoiceCat,
  harmony: HarmonyCat,
};

/** the library section an exercise is listed under (a range run: its base's) */
export function sectionOf(kind: Activity['kind'], id: string): string {
  return kind === 'ear' ? 'ear-drills' : (melodyById(id)?.category ?? 'melody');
}

/**
 * A section's cat on a dark rounded square. Rasterised: rounded corners
 * clipping vector art need an off-screen pass the list would otherwise repeat
 * on every scroll frame.
 */
export function SectionCat({ section, size }: { section: string; size: number }) {
  const Cat = SECTION_CATS[section] ?? MelodiesCat;
  return (
    <View shouldRasterizeIOS renderToHardwareTextureAndroid style={[styles.square, { width: size, height: size }]}>
      <Cat width={size} height={size} viewBox={ART_FRAME} />
    </View>
  );
}

const styles = StyleSheet.create({
  square: { borderRadius: 10, overflow: 'hidden', backgroundColor: palette.iconWell },
});
