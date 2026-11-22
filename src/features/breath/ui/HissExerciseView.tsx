import { StyleSheet, View } from 'react-native';
import { AppText, Button, ProgressBar } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { formatNumber, useTranslation } from '@/shared/i18n';
import { DIAGNOSTICS_AVAILABLE } from '@/features/pitch-detection';
import { useBreathStore } from '../model/breathStore';
import { useHissSession } from '../model/useHissSession';

/** after this long waiting with nothing heard, suggest holding the phone closer */
const CANT_HEAR_MS = 15_000;
/** how many recent tries the result lists */
const RECENT_SHOWN = 5;

/** seconds to one decimal in the user's locale, e.g. 27.4 / 27,4 */
const formatSeconds = (seconds: number) => formatNumber(seconds, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/**
 * The long-"sss" breath exercise: an intro, then a timer that starts with the
 * hiss and stops when it ends, then the result against the personal best.
 */
export function HissExerciseView({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const session = useHissSession();
  const best = useBreathStore((s) => s.best);
  const attempts = useBreathStore((s) => s.attempts);
  const { stage } = session;

  if (stage === 'intro' || stage === 'tooNoisy' || stage === 'error') {
    const problem = stage === 'tooNoisy' ? t('breath.tooNoisy') : stage === 'error' ? session.errorMessage : null;
    return (
      <View style={styles.fill}>
        <View style={styles.center}>
          <AppText variant="title" center>
            {t('breath.intro.heading')}
          </AppText>
          <AppText variant="body" center color={palette.textSecondary} style={styles.paragraph}>
            {t('breath.intro.body')}
          </AppText>
          <AppText variant="small" center color={palette.textFaint} style={styles.paragraph}>
            {t('breath.intro.goal')}
          </AppText>
          {best !== null && (
            <AppText variant="label" center color={palette.accent} style={styles.paragraph}>
              {t('breath.result.bestSoFar', { seconds: formatSeconds(best) })}
            </AppText>
          )}
          {problem && (
            <AppText variant="small" center color={palette.danger} style={styles.paragraph}>
              {problem}
            </AppText>
          )}
        </View>
        <Button title={problem ? t('common.tryAgain') : t('breath.intro.start')} onPress={session.start} />
      </View>
    );
  }

  if (stage === 'done' && session.result) {
    const { seconds, isNewBest } = session.result;
    return (
      <View style={styles.fill}>
        <View style={styles.center}>
          <AppText variant="subtitle" center color={palette.textSecondary}>
            {t('breath.result.heading')}
          </AppText>
          <AppText variant="display" center style={styles.timer}>
            {t('breath.seconds', { value: formatSeconds(seconds) })}
          </AppText>
          <AppText variant="label" center color={isNewBest ? palette.accent : palette.textSecondary}>
            {isNewBest ? t('breath.result.newBest') : t('breath.result.bestSoFar', { seconds: formatSeconds(best ?? seconds) })}
          </AppText>

          {attempts.length > 1 && (
            <View style={styles.recent}>
              <AppText variant="small" center color={palette.textFaint}>
                {t('breath.result.recent')}
              </AppText>
              <AppText variant="body" center color={palette.textSecondary} style={styles.recentList}>
                {attempts
                  .slice(0, RECENT_SHOWN)
                  .map((a) => t('breath.seconds', { value: formatSeconds(a.seconds) }))
                  .join('  ·  ')}
              </AppText>
            </View>
          )}
        </View>
        <Button title={t('breath.result.tryAgain')} onPress={session.start} />
        <Button title={t('breath.result.done')} variant="transparent" onPress={onDone} style={styles.secondary} />
      </View>
    );
  }

  // calibrating · waiting · hissing
  const hissing = stage === 'hissing';
  const message =
    stage === 'calibrating'
      ? t('breath.calibrating')
      : hissing
        ? t('breath.hissing')
        : session.waitingMs > CANT_HEAR_MS
          ? t('breath.cantHear')
          : t('breath.waiting');

  return (
    <View style={styles.fill}>
      <View style={styles.center}>
        <AppText variant="display" center color={hissing ? palette.textPrimary : palette.textFaint} style={styles.timer}>
          {t('breath.seconds', { value: formatSeconds(hissing ? session.elapsedMs / 1000 : 0) })}
        </AppText>
        <View style={styles.meter}>
          <ProgressBar progress={session.strength} height={6} />
        </View>
        <AppText variant="body" center color={palette.textSecondary} style={styles.paragraph}>
          {message}
        </AppText>
        {DIAGNOSTICS_AVAILABLE && (
          <AppText variant="caption" center color={palette.textFaint} style={styles.paragraph}>
            {/* rules-ok: dev-only tuning readout, never shown in release builds */}
            {`level ${session.debug.level.toFixed(4)} · zcr ${session.debug.zcr.toFixed(2)} · hf ${session.debug.hfRatio.toFixed(2)}`}
          </AppText>
        )}
      </View>
      <Button title={t('common.cancel')} variant="ghost" onPress={session.reset} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, paddingBottom: spacing.xl },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.lg },
  paragraph: { marginTop: spacing.md },
  timer: { marginVertical: spacing.lg, fontVariant: ['tabular-nums'] },
  meter: { alignSelf: 'stretch', marginHorizontal: spacing.xxl },
  recent: { marginTop: spacing.xl },
  recentList: { marginTop: spacing.xs },
  secondary: { marginTop: spacing.sm },
});
