import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import type { RootScreenProps, ShareStory } from '@/app/navigation/types';
import { useEntitlement } from '@/features/subscription';
import { AppText, BackButton, Screen } from '@/shared/ui';
import { palette, radii, spacing, whiteAlpha } from '@/shared/theme';
import { formatDate, useTranslation } from '@/shared/i18n';
import { offPitchWords } from '@/shared/lib/pitchWords';
import { track } from '@/shared/lib/analytics';
import { availableShareTargets, shareViewAsImage, shareViewTo, type ShareTarget } from '@/shared/lib/shareImage';
import { StoryCard } from './StoryCard';
import { DayStoryCard } from './DayStoryCard';
import { STORY_H, STORY_W } from './StoryBackdrop';

/**
 * A phrase result, or the day's practice, as an Instagram-story image: a
 * preview of exactly what will be shared, and the apps to share it to.
 * Sharing returns to the screen that opened it.
 */
export function ShareResultScreen({ navigation, route }: RootScreenProps<'ShareResult'>) {
  const { t } = useTranslation();
  const p = route.params;
  const cardRef = useRef<View>(null);
  const [sharing, setSharing] = useState(false);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const fileName = p.kind === 'day' ? 'pitchgym-progress' : 'pitchgym-result';

  // the card keeps its real size (so it snapshots at full story resolution)
  // and is scaled down to fit the preview area
  const scale = box.width > 0 ? Math.min(box.width / STORY_W, box.height / STORY_H) : 0;

  // the apps on this phone the image can go straight into
  const [targets, setTargets] = useState<ShareTarget[]>([]);
  useEffect(() => {
    let live = true;
    void availableShareTargets().then((found) => live && setTargets(found));
    return () => {
      live = false;
    };
  }, []);

  const finish = (via: string) => {
    if (p.kind === 'day') track('share_card_shared', { streak: p.streak, exercises: p.exerciseCount, via });
    else track('result_card_shared', { score: p.score, via });
    navigation.goBack();
  };
  const failed = () => Toast.show({ type: 'error', text1: t('session.complete.shareFailed') });

  /** one tap into one app; backing out of it keeps the user here to try another */
  const shareTo = async (target: ShareTarget) => {
    if (sharing) return;
    setSharing(true);
    const outcome = await shareViewTo(target, cardRef, fileName);
    setSharing(false);
    if (outcome === 'shared') finish(target);
    else if (outcome === 'failed') failed();
  };

  /** the system sheet, for everything else (TikTok, Messages, saving the image…) */
  const shareMore = async () => {
    if (sharing) return;
    setSharing(true);
    const shared = await shareViewAsImage(cardRef, fileName);
    setSharing(false);
    if (shared) finish('sheet');
    else failed();
  };

  return (
    <Screen>
      <View style={styles.header}>
        <BackButton onPress={navigation.goBack} />
        <AppText variant="label">{p.kind === 'day' ? t('session.complete.shareTitle') : t('staff.share.title')}</AppText>
      </View>

      <View style={styles.preview} onLayout={(e: LayoutChangeEvent) => setBox(e.nativeEvent.layout)}>
        {scale > 0 && (
          <View style={[styles.frame, { width: STORY_W * scale, height: STORY_H * scale }]}>
            <View
              style={[
                styles.scaled,
                { left: (STORY_W * scale - STORY_W) / 2, top: (STORY_H * scale - STORY_H) / 2, transform: [{ scale }] },
              ]}
            >
              {p.kind === 'day' ? <DayStoryCard ref={cardRef} day={p} /> : <PhraseStory ref={cardRef} story={p} />}
            </View>
          </View>
        )}
      </View>

      <View style={styles.targets}>
        {targets.map((target) => (
          <TargetButton key={target} icon={TARGET_ICON[target]} label={TARGET_LABEL[target]} disabled={sharing} onPress={() => void shareTo(target)} />
        ))}
        <TargetButton icon="ellipsis-horizontal" label={t('staff.share.more')} disabled={sharing} onPress={() => void shareMore()} />
      </View>
    </Screen>
  );
}

const today = () => formatDate(new Date(), { day: 'numeric', month: 'long' });

/** a phrase result's card, its pitch stat in words (or cents, for Premium) */
const PhraseStory = forwardRef<View, { story: Extract<ShareStory, { kind: 'phrase' }> }>(function PhraseStory({ story: p }, ref) {
  const { t } = useTranslation();
  const precise = useEntitlement('precise-pitch-numbers');
  const result = useMemo(
    () => ({
      title: p.title,
      meta: p.meta,
      score: p.score,
      // raw cents are Premium; the free tier gets words
      pitch: precise ? t('staff.summary.metaDeviation', { cents: Math.round(p.avgCents) }) : offPitchWords(p.avgCents),
      rhythm: p.rhythm,
      stability: p.stability,
      notesOnPitch: p.notesOnPitch,
      notesTotal: p.notesTotal,
      date: today(),
    }),
    [p, precise, t],
  );
  return <StoryCard ref={ref} result={result} />;
});

type IconName = keyof typeof Ionicons.glyphMap;

const TARGET_ICON: Record<ShareTarget, IconName> = {
  instagramStories: 'logo-instagram',
  facebookStories: 'logo-facebook',
  whatsapp: 'logo-whatsapp',
  telegram: 'paper-plane',
};

/* rules-ok: app names, never translated */
const TARGET_LABEL: Record<ShareTarget, string> = {
  instagramStories: 'Instagram', // rules-ok: app name
  facebookStories: 'Facebook', // rules-ok: app name
  whatsapp: 'WhatsApp', // rules-ok: app name
  telegram: 'Telegram', // rules-ok: app name
};

/** one share destination: a round icon with its name under it */
function TargetButton({ icon, label, onPress, disabled }: { icon: IconName; label: string; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.target, (pressed || disabled) && styles.dimmed]}
    >
      <View style={styles.targetIcon}>
        <Ionicons name={icon} size={24} color={palette.textPrimary} />
      </View>
      <AppText variant="caption" color={palette.textSecondary} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  preview: { flex: 1, marginVertical: spacing.lg, alignItems: 'center', justifyContent: 'center' },
  frame: { borderRadius: radii.lg, overflow: 'hidden' },
  scaled: { position: 'absolute', width: STORY_W, height: STORY_H },
  targets: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, paddingBottom: spacing.md },
  target: { alignItems: 'center', gap: spacing.xs, width: 64 },
  targetIcon: { width: 56, height: 56, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: whiteAlpha(0.1) },
  dimmed: { opacity: 0.6 },
});
