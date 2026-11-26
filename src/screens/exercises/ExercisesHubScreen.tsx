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
import Toast from 'react-native-toast-message';
import { SectionList, StyleSheet, View, type SectionListData, type SectionListRenderItem } from 'react-native';
import { AppText, Screen, TabTitleRow } from '@/shared/ui';
import { spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { track } from '@/shared/lib/analytics';
import { useFloatingTabBarClearance } from '@/app/navigation/FloatingTabBar';
import type { ExercisesScreenProps } from '@/app/navigation/types';
import { useExerciseLibrary, type LibraryItem, type LibrarySection } from './useExerciseLibrary';
import { SectionHeader } from './ui/SectionHeader';
import { EarDrillRow } from './ui/EarDrillRow';
import { BreathRow } from './ui/BreathRow';
import { MelodyRow } from './ui/MelodyRow';
import { ExerciseMenu } from './ui/ExerciseMenu';
import { LibraryPremiumBanner } from './ui/LibraryPremiumBanner';
import type { MenuAnchor } from './ui/ExerciseRowFrame';
import { addToToday } from '../session/lessonFlow';

const keyOf = (item: LibraryItem) => item.id;

/** the row whose ⋮ menu is open, and the level picked on it */
interface OpenMenu {
  item: LibraryItem;
  section: string;
  anchor: MenuAnchor;
  difficultyId?: string;
}

/** a section as the list sees it: its rows only while it is open */
type VisibleSection = LibrarySection & { open: boolean };

export function ExercisesHubScreen({ navigation }: ExercisesScreenProps<'ExercisesHub'>) {
  const { t } = useTranslation();
  const tabBarClearance = useFloatingTabBarClearance(spacing.xl);
  const breathLabels = useMemo(() => ({ label: t('breath.section'), tagline: t('breath.sectionTagline') }), [t]);
  const { sections, best, isPremium, openPaywall } = useExerciseLibrary(t('profile.picker.earDrills'), breathLabels);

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
        return { ...s, open, data: open ? s.data : [] };
      }),
    [sections, openKeys],
  );

  // stable handlers taking the row's id, so the memoised rows don't all
  // re-render together
  // a row tap starts the exercise at once; its info screen is the ⋮ → About way in
  const startDrill = useCallback(
    (exerciseId: string, difficultyId: string | undefined) => navigation.navigate('EarSession', { exerciseId, difficultyId, intro: false }),
    [navigation],
  );
  const openMelody = useCallback((exerciseId: string) => navigation.navigate('MelodyPractice', { exerciseId, intro: false }), [navigation]);
  // the whole song is a library choice
  const openWholeSong = useCallback(
    (exerciseId: string) => navigation.navigate('MelodyPractice', { exerciseId, whole: true, intro: false }),
    [navigation],
  );
  const openBreath = useCallback(() => navigation.navigate('HissExercise', { intro: false }), [navigation]);

  // every row by id, with its section's name, for the ⋮ menu
  const rowsById = useMemo(() => {
    const map = new Map<string, { item: LibraryItem; section: string }>();
    for (const section of sections) for (const item of section.data) map.set(item.id, { item, section: section.label });
    return map;
  }, [sections]);
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const openMenu = useCallback(
    (itemId: string, anchor: MenuAnchor, difficultyId?: string) => {
      const row = rowsById.get(itemId);
      if (row) setMenu({ ...row, anchor, difficultyId });
    },
    [rowsById],
  );

  /** today only: the program itself is untouched, so it is gone tomorrow */
  const addMenuRowToToday = async () => {
    if (!menu || menu.item.kind === 'breath') return;
    const { item, difficultyId } = menu;
    setMenu(null);
    const added =
      item.kind === 'drill' ? await addToToday('ear', item.drill.id, difficultyId) : await addToToday('melody', item.exercise.id);
    if (added) track('library_added_to_today', { exercise: item.kind === 'drill' ? item.drill.id : item.exercise.id });
    Toast.show(
      added
        ? { type: 'success', text1: t('exercises.menu.added'), text2: t('exercises.menu.addedBody') }
        : { type: 'info', text1: t('exercises.menu.alreadyAdded') },
    );
  };

  /** About: the exercise's own flow, opening on its info screen */
  const openAbout = () => {
    if (!menu) return;
    const { item, difficultyId } = menu;
    setMenu(null);
    if (item.kind === 'breath') navigation.navigate('HissExercise', { intro: true });
    else if (item.kind === 'drill') navigation.navigate('EarSession', { exerciseId: item.drill.id, difficultyId, intro: true });
    else navigation.navigate('MelodyPractice', { exerciseId: item.exercise.id, intro: true });
  };

  const renderItem: SectionListRenderItem<LibraryItem, VisibleSection> = useCallback(
    ({ item }) =>
      item.kind === 'breath' ? (
        <BreathRow id={item.id} onPress={openBreath} onMenu={openMenu} />
      ) : item.kind === 'drill' ? (
        <EarDrillRow id={item.id} drill={item.drill} locked={item.locked} onLocked={openPaywall} onStart={startDrill} onMenu={openMenu} />
      ) : (
        <MelodyRow
          exercise={item.exercise}
          locked={item.locked}
          best={best[item.exercise.id]}
          premium={isPremium}
          onLocked={openPaywall}
          onPress={openMelody}
          onWholeSong={openWholeSong}
          onMenu={openMenu}
        />
      ),
    [best, isPremium, openPaywall, startDrill, openMelody, openWholeSong, openBreath, openMenu],
  );
  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<LibraryItem, VisibleSection> }) => (
      <SectionHeader
        id={section.key}
        label={section.label}
        tagline={section.tagline}
        locked={section.allLocked}
        open={section.open}
        onToggle={toggleSection}
      />
    ),
    [toggleSection],
  );
  const header = useMemo(
    () => (
      <View style={styles.header}>
        {!isPremium && <LibraryPremiumBanner onPress={openPaywall} />}
        <TabTitleRow>
          <AppText variant="headline">{t('nav.exercises')}</AppText>
        </TabTitleRow>
        <AppText variant="body" style={styles.subtitle}>
          {t('exercises.subtitle')}
        </AppText>
      </View>
    ),
    [t, isPremium, openPaywall],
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

      <ExerciseMenu
        anchor={menu?.anchor ?? null}
        onAdd={menu && menu.item.kind !== 'breath' ? () => void addMenuRowToToday() : undefined}
        onAbout={openAbout}
        onClose={() => setMenu(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, gap: spacing.lg },
  subtitle: { marginTop: -spacing.md, marginBottom: spacing.sm },
});
