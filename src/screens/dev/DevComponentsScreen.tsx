/**
 * DEV ONLY — previews of UI that isn't a route of its own (result cards,
 * banners, sheets, modals), with every variant one tap away. Mock data only:
 * buttons log instead of acting.
 */
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@/shared/theme';
import { AppText, Button, Screen } from '@/shared/ui';
import { SPEED_LEVELS, type ScaleDirection, type SpeedLevel } from '@/features/staff-practice';
import type { SingingLevel } from '@/features/learning';
import { LevelResultCard } from '@/screens/staff-practice/LevelResultCard';
import { PracticeSettingsSheet } from '@/screens/staff-practice/session/PracticeSettingsSheet';
import { FirstDayBanner } from '@/screens/home/ui/FirstDayBanner';
import { ShareCardModal } from '@/screens/session/complete/ShareCardModal';

const log = (what: string) => () => console.log(`[dev preview] ${what}`);

interface Preview {
  name: string;
  variants: string[];
  render: (variant: string) => ReactNode;
}

const LEVELS: SingingLevel[] = ['newbie', 'rising-star', 'headliner'];

const PREVIEWS: Preview[] = [
  {
    name: 'Level result',
    variants: LEVELS,
    render: (v) => (
      <LevelResultCard
        level={v as SingingLevel}
        title="Major pentatonic scale"
        meta="Scales, arpeggios & warm-ups · 1 min · Easy"
        onSave={log('save level')}
        onTryAgain={log('try again')}
        onClose={log('close')}
      />
    ),
  },
  {
    name: 'First-day banner',
    variants: ['default'],
    render: () => <FirstDayBanner />,
  },
  {
    name: 'Share card',
    variants: ['1-day streak', '12-day streak'],
    render: (v) => <ShareCardPreview streak={v.startsWith('1-') ? 1 : 12} />,
  },
  {
    name: 'Practice settings',
    variants: ['free', 'premium', 'free + direction', 'premium + direction'],
    render: (v) => <SettingsPreview premium={v.startsWith('premium')} withDirection={v.endsWith('direction')} />,
  },
];

/** a modal is opened by a button, so closing it doesn't leave the preview blank */
function ShareCardPreview({ streak }: { streak: number }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button title="Open share card" onPress={() => setOpen(true)} />
      <ShareCardModal visible={open} onClose={() => setOpen(false)} streak={streak} time="12 min" exerciseCount={4} />
    </>
  );
}

function SettingsPreview({ premium, withDirection }: { premium: boolean; withDirection: boolean }) {
  const [open, setOpen] = useState(true);
  const [rate, setRate] = useState<SpeedLevel>(1);
  const [direction, setDirection] = useState<ScaleDirection>('up');
  return (
    <>
      <Button title="Open settings sheet" onPress={() => setOpen(true)} />
      <PracticeSettingsSheet
        visible={open}
        onClose={() => setOpen(false)}
        bpm={90}
        levels={SPEED_LEVELS}
        rate={rate}
        onRate={setRate}
        premium={premium}
        onLocked={log('locked speed')}
        direction={withDirection ? direction : null}
        onDirection={setDirection}
      />
    </>
  );
}

export function DevComponentsScreen() {
  const navigation = useNavigation();
  const { palette, radii } = useTheme();
  const [previewIdx, setPreviewIdx] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const preview = PREVIEWS[previewIdx];
  const variant = preview.variants[Math.min(variantIdx, preview.variants.length - 1)];

  const chips = (items: string[], selected: number, onSelect: (i: number) => void) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {items.map((item, i) => (
        <Pressable
          key={item}
          onPress={() => onSelect(i)}
          style={[styles.chip, { borderRadius: radii.pill, backgroundColor: i === selected ? palette.accent : palette.surfaceElevated }]}
        >
          <AppText variant="caption" color={i === selected ? palette.background : palette.textSecondary}>
            {item}
          </AppText>
        </Pressable>
      ))}
    </ScrollView>
  );

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title">Components</AppText>
        <Pressable onPress={() => navigation.goBack()}>
          <AppText variant="label" color={palette.accent}>Close</AppText>
        </Pressable>
      </View>
      {chips(PREVIEWS.map((p) => p.name), previewIdx, (i) => {
        setPreviewIdx(i);
        setVariantIdx(0);
      })}
      {preview.variants.length > 1 && chips(preview.variants, variantIdx, setVariantIdx)}
      {/* keyed so each variant mounts fresh (modals reopen, state resets) */}
      <View key={`${preview.name}:${variant}`} style={styles.stage}>
        {preview.render(variant)}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  chips: { gap: 8, paddingBottom: 10 },
  chip: { paddingHorizontal: 12, paddingVertical: 6 },
  stage: { flex: 1, paddingTop: 8 },
});
