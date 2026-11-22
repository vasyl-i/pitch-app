/**
 * The Exercises tab: every exercise in one place — ear-training drills and
 * melody/scale practice, grouped by category. Premium exercises are shown
 * locked so free users see what's available.
 *
 * Every section starts closed: the tab opens on a short list of headers and
 * a section's rows mount only when it is opened. Closed sections are passed
 * to the list with no data, so they cost one header each.
 *
 * A SectionList, not a ScrollView: the library is ~30 rows of ~20 native
 * views each, and mounting all of them at once stalled the UI thread when
 * the tab opened. Virtualised, only the rows near the screen exist.
 */
import { useCallback, useMemo, useState } from 'react';
import { SectionList, StyleSheet, View, type SectionListData, type SectionListRenderItem } from 'react-native';
import { AppText, Screen, TabTitleRow } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { useFloatingTabBarClearance } from '@/app/navigation/FloatingTabBar';
import type { ExercisesScreenProps } from '@/app/navigation/types';
import { useExerciseLibrary, type LibraryItem, type LibrarySection } from './useExerciseLibrary';
import { useAddToDay } from './useAddToDay';
import { SectionHeader } from './ui/SectionHeader';
import { EarDrillRow } from './ui/EarDrillRow';
import { BreathRow } from './ui/BreathRow';
import { MelodyRow } from './ui/MelodyRow';
import { DayPickerModal } from './ui/DayPickerModal';
import { AddedToast } from './ui/AddedToast';

const keyOf = (item: LibraryItem) => item.id;

/** a section as the list sees it: its rows only while it is open */
type VisibleSection = LibrarySection & { open: boolean; count: number };

export function ExercisesHubScreen({ navigation }: ExercisesScreenProps<'ExercisesHub'>) {
  const { t } = useTranslation();
  const tabBarClearance = useFloatingTabBarClearance(spacing.xl);
  const breathLabels = useMemo(() => ({ label: t('breath.section'), tagline: t('breath.sectionTagline') }), [t]);
  const { sections, best, isPremium, openPaywall } = useExerciseLibrary(t('profile.picker.earDrills'), breathLabels);
  const addToPlan = useAddToDay();
  const { pick } = addToPlan;

  // which sections are open; all closed when the tab first opens
  const [openKeys, setOpenKeys] = useState<ReadonlySet<string>>(() => new Set());
  const toggleSection = useCallback((key: string) => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }, []);
  const visibleSections = useMemo(
    (): VisibleSection[] =>
      sections.map((s) => {
        const open = openKeys.has(s.key);
        return { ...s, open, count: s.data.length, data: open ? s.data : [] };
      }),
    [sections, openKeys],
  );

  // stable handlers taking the row's id, so the memoised rows don't all
  // re-render when the day picker or the toast opens
  const startDrill = useCallback(
    (exerciseId: string, difficultyId: string | undefined) => navigation.navigate('EarSession', { exerciseId, difficultyId }),
    [navigation],
  );
  const addDrill = useCallback((activityId: string, difficultyId: string | undefined) => pick({ activityId, kind: 'ear', difficultyId }), [pick]);
  const openMelody = useCallback((exerciseId: string) => navigation.navigate('MelodyPractice', { exerciseId }), [navigation]);
  // the whole song is a library choice only: it can't be added to a plan
  const openWholeSong = useCallback((exerciseId: string) => navigation.navigate('MelodyPractice', { exerciseId, whole: true }), [navigation]);
  const addMelody = useCallback((activityId: string) => pick({ activityId, kind: 'melody' }), [pick]);
  const openBreath = useCallback(() => navigation.navigate('HissExercise'), [navigation]);

  const renderItem: SectionListRenderItem<LibraryItem, VisibleSection> = useCallback(
    ({ item }) =>
      item.kind === 'breath' ? (
        <BreathRow id={item.id} color={item.color} onPress={openBreath} />
      ) : item.kind === 'drill' ? (
        <EarDrillRow drill={item.drill} color={item.color} locked={item.locked} onLocked={openPaywall} onStart={startDrill} onAdd={addDrill} />
      ) : (
        <MelodyRow
          exercise={item.exercise}
          color={item.color}
          locked={item.locked}
          best={best[item.exercise.id]}
          premium={isPremium}
          onLocked={openPaywall}
          onPress={openMelody}
          onAdd={addMelody}
          onWholeSong={openWholeSong}
        />
      ),
    [best, isPremium, openPaywall, startDrill, addDrill, openMelody, addMelody, openWholeSong, openBreath],
  );
  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<LibraryItem, VisibleSection> }) => (
      <SectionHeader
        id={section.key}
        label={section.label}
        tagline={section.tagline}
        locked={section.allLocked}
        count={section.count}
        open={section.open}
        onToggle={toggleSection}
      />
    ),
    [toggleSection],
  );
  const header = useMemo(
    () => (
      <View style={styles.header}>
        <TabTitleRow>
          <AppText variant="title">{t('nav.exercises')}</AppText>
        </TabTitleRow>
        <AppText variant="body" style={styles.subtitle}>
          {t('exercises.subtitle')}
        </AppText>
      </View>
    ),
    [t],
  );

  return (
    <Screen noHorizontalPadding noBottomPadding>
      <SectionList
        sections={visibleSections}
        keyExtractor={keyOf}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        ListHeaderComponent={header}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: tabBarClearance }}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
      />

      <DayPickerModal entry={addToPlan.entry} weeklyPlan={addToPlan.weeklyPlan} onSelect={addToPlan.addToDay} onClose={addToPlan.cancel} />
      {addToPlan.toast && <AddedToast message={addToPlan.toast} onDone={addToPlan.clearToast} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg },
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.md },
});
