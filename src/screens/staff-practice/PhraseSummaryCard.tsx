import { StyleSheet, View } from 'react-native';
import CloseIcon from '../../../assets/svg/CloseIcon';
import ShareIcon from '../../../assets/svg/ShareIcon';
import { AppText, Button, CatScoreBoard, CircleIconButton, COMPACT_SCREEN } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { useEntitlement } from '@/features/subscription';
import { offPitchWords } from '@/shared/lib/pitchWords';
import type { AttemptComparison, PhraseSummary } from '@/features/staff-practice';

interface SummaryAction {
  title: string;
  onPress: () => void;
}

/**
 * Post-phrase summary: close and share in the header with the exercise
 * between them, the score on the cat's board, then the host screen's
 * buttons — guided practice continues the lesson, free practice goes again.
 *
 * The headline score is the *unaided* attempt — that is the one that
 * measures what was learned, and the one persisted to progress.
 */
export function PhraseSummaryCard({ summary, title, meta, primary, secondary, onClose, onShare, roundLabel, listen }: {
  summary: PhraseSummary;
  /** the exercise's name, and its "Warm-up · 1 min · Easy" line */
  title: string;
  meta: string;
  /** which round this was, e.g. "Round 2 of 5", for exercises sung over several keys */
  roundLabel?: string;
  /** the assisted-vs-unaided comparison; not shown on this card yet */
  comparison?: AttemptComparison | null;
  primary: SummaryAction;
  secondary: SummaryAction;
  /** the header's ×: leave (home from a lesson, back from the library) */
  onClose: () => void;
  onShare: () => void;
  /** hear the take just sung; absent when there is none to play */
  listen?: { playing: boolean; toggle: () => void };
}) {
  const { t } = useTranslation();
  const precise = useEntitlement('precise-pitch-numbers');
  const stats = [
    precise ? t('staff.summary.metaDeviation', { cents: Math.round(summary.avgCents) }) : offPitchWords(summary.avgCents),
    t('staff.summary.metaRhythm', { rhythm: summary.rhythm }),
  ];

  return (
    <View style={styles.fill}>
      <View style={styles.header}>
        <CircleIconButton label={t('common.close')} onPress={onClose} icon={<CloseIcon width={12} height={12} viewBox="0 0 9 9" />} />
        <View style={styles.heading}>
          <AppText variant="small" color={palette.textFaint} numberOfLines={1}>
            {meta}
          </AppText>
          <AppText variant="label" numberOfLines={1}>
            {title}
          </AppText>
        </View>
        <CircleIconButton label={t('staff.summary.share')} onPress={onShare} icon={<ShareIcon width={18} height={18} viewBox="0 0 16 16" />} />
      </View>

      <View style={styles.result}>
        <AppText variant="body" color={palette.textSecondaryElevated} style={styles.title}>
          {roundLabel ? `${t('staff.summary.yourScore')} · ${roundLabel}` : t('staff.summary.yourScore')}
        </AppText>
        <CatScoreBoard>
          <AppText variant="score" color={palette.accent}>{`${summary.score}%`}</AppText>
          {/* the small board is too narrow for one line: each stat gets its own */}
          <AppText variant="caption" color={palette.textSecondaryElevated} center>
            {stats.join(COMPACT_SCREEN ? '\n' : '  ·  ')}
          </AppText>
        </CatScoreBoard>
      </View>

      <View style={styles.actions}>
        {listen && (
          <Button
            title={listen.playing ? t('staff.summary.stopListening') : t('staff.summary.listen')}
            variant="transparent"
            onPress={listen.toggle}
            style={styles.listen}
          />
        )}
        <Button title={primary.title} onPress={primary.onPress} />
        <Button title={secondary.title} variant="ghost" onPress={secondary.onPress} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heading: { flex: 1, gap: 2 },
  result: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { marginBottom: spacing.xl },
  listen: { height: 44 },
  actions: { paddingBottom: spacing.xl, gap: 20 },
});
