/**
 * Bluetooth headphone delay: shown only while a Bluetooth device is the
 * output. "Automatic" uses the system's estimate (or a typical value when it
 * has none); the other chips are the user's own setting for this device.
 *
 * The test plays a repeating click and flashes a dot at the moment the click
 * should reach the ear with the chosen delay — when the two coincide, the
 * setting is right. It needs no microphone, so it works with any headphones.
 */
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  audioContext,
  audioNow,
  createToneGroup,
  currentOutputDevice,
  setCalibratedLatency,
  watchOutputRoute,
  type OutputDevice,
  type ToneGroup,
} from '@/shared/audio';
import { AppText, Button, ChipGroup } from '@/shared/ui';
import { palette, spacing, whiteAlpha } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';

/** the user's choices, in milliseconds; null is "automatic" */
const DELAY_CHOICES_MS = [100, 150, 200, 250, 300, 350] as const;
const CLICK_EVERY_MS = 900;
/** scheduling headroom so the click is never asked to start in the past */
const CLICK_LEAD_SEC = 0.05;
const FLASH_MS = 120;
const CLICK_MIDI = 84;

export function BluetoothDelaySection() {
  const { t } = useTranslation();
  const [device, setDevice] = useState<OutputDevice>(() => currentOutputDevice());
  const [testing, setTesting] = useState(false);
  const [lit, setLit] = useState(false);
  const latencyRef = useRef(device.latencySec);
  latencyRef.current = device.latencySec;

  // the route watcher fires once on mount and again on every route change
  useEffect(() => watchOutputRoute(() => setDevice(currentOutputDevice())), []);

  useEffect(() => {
    if (!testing || !device.bluetooth) return;
    let group: ToneGroup | null = null;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
    };

    const click = () => {
      group?.cancel();
      group = createToneGroup({ claimsSpeaker: false });
      group.schedule({ midi: CLICK_MIDI, at: audioNow() + CLICK_LEAD_SEC, duration: 0.08, volume: 0.6 });
      later(() => {
        setLit(true);
        later(() => setLit(false), FLASH_MS);
      }, (CLICK_LEAD_SEC + latencyRef.current) * 1000);
    };

    let interval: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;
    const ctx = audioContext();
    void Promise.resolve(ctx.state === 'suspended' ? ctx.resume() : undefined).then(() => {
      if (cancelled) return;
      click();
      interval = setInterval(click, CLICK_EVERY_MS);
    });

    return () => {
      cancelled = true;
      if (interval) clearInterval(interval);
      timers.forEach(clearTimeout);
      group?.cancel();
      setLit(false);
    };
  }, [testing, device.bluetooth]);

  if (!device.bluetooth) return null;

  const options = [
    { value: null, label: t('profile.soundSettings.bluetooth.auto') },
    ...DELAY_CHOICES_MS.map((ms) => ({ value: ms as number | null, label: t('profile.soundSettings.bluetooth.milliseconds', { value: ms }) })),
  ];
  const selected = device.calibratedSec === null ? null : Math.round(device.calibratedSec * 1000);

  const choose = (ms: number | null) => {
    setCalibratedLatency(device.name, ms === null ? null : ms / 1000);
    setDevice(currentOutputDevice());
    track('bluetooth_delay_set', { delay_ms: ms, automatic: ms === null });
  };

  return (
    <View>
      <ChipGroup title={t('profile.soundSettings.bluetooth.title')} options={options} selected={[selected]} onSelect={choose} />
      <AppText variant="small" color={palette.textSecondary} gradient={false}>
        {device.name
          ? t('profile.soundSettings.bluetooth.helpNamed', { name: device.name })
          : t('profile.soundSettings.bluetooth.help')}
      </AppText>
      <View style={styles.test}>
        <View style={[styles.dot, lit && styles.dotLit]} />
        <Button
          title={testing ? t('profile.soundSettings.bluetooth.stopTest') : t('profile.soundSettings.bluetooth.test')}
          variant="ghost"
          onPress={() => setTesting((on) => !on)}
          style={styles.testButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  test: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginTop: spacing.lg },
  dot: { width: 28, height: 28, borderRadius: 14, backgroundColor: whiteAlpha(0.12) },
  dotLit: { backgroundColor: palette.accent },
  testButton: { flex: 1 },
});
