import { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ExerciseDefinition } from '@/features/ear-training';
import { AppText } from '@/shared/ui';
import { palette, radii, whiteAlpha } from '@/shared/theme';
import { ExerciseRowFrame, type MenuAnchor } from './ExerciseRowFrame';

/** an ear-training drill, with its difficulty levels as chips under it */
export const EarDrillRow = memo(function EarDrillRow({ id, drill, locked, onStart, onLocked, onMenu }: {
  /** the row's library id */
  id: string;
  drill: ExerciseDefinition;
  locked: boolean;
  onStart: (drillId: string, difficultyId: string | undefined) => void;
  onLocked: () => void;
  /** the ⋮ menu, with the level picked on the row */
  onMenu: (itemId: string, anchor: MenuAnchor, difficultyId: string | undefined) => void;
}) {
  const [level, setLevel] = useState<string | undefined>(drill.defaultDifficulty ?? undefined);

  return (
    <ExerciseRowFrame
      title={drill.title}
      description={drill.tagline}
      locked={locked}
      onPress={locked ? onLocked : () => onStart(drill.id, level)}
      onMenu={(anchor) => onMenu(id, anchor, level)}
    >
      {drill.difficulties && (
        <View style={styles.chips}>
          {drill.difficulties.map((d) => {
            const selected = d.id === level;
            return (
              <Pressable
                key={d.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setLevel(d.id)}
                style={[styles.chip, selected && styles.selectedChip]}
              >
                <AppText variant="caption" color={selected ? palette.textPrimary : palette.textSecondary}>
                  {d.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      )}
    </ExerciseRowFrame>
  );
});

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  // the same chip as the tempo picker (see TempoChips): selected is outlined
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radii.pill, borderWidth: 1, borderColor: 'transparent', backgroundColor: whiteAlpha(0.1) },
  selectedChip: { backgroundColor: 'transparent', borderColor: whiteAlpha(0.4) },
});
