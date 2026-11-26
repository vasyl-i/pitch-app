import { useLayoutEffect, type ReactNode } from 'react';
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
export function HissExerciseView({ onDone, autoStart = false }: {
  onDone: () => void;
  /** skip the intro and start listening on mount */
  autoStart?: boolean;
}) {
  const { t } = useTranslation();
  const session = useHissSession();
  const best = useBreathStore((s) => s.best);
  const attempts = useBreathStore((s) => s.attempts);
  const { stage } = session;
  // once, before the first paint so the intro never flashes; a later return to
  // the intro (too noisy, an error) waits for Start
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (autoStart) session.start();
  }, []);

  const showIntro = stage === 'intro' || stage === 'tooNoisy' || stage === 'error';
  const done = stage === 'done' && session.result !== null;
  const hissing = stage === 'hissing';

  let body: ReactNode;
  if (showIntro) {
    const problem = stage === 'tooNoisy' ? t('breath.tooNoisy') : stage === 'error' ? session.errorMessage : null;
    body = (
      <>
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
      </>
    );
  } else {
    // calibrating · waiting · hissing · done share one frame: the timer never moves
    const seconds = done ? session.result!.seconds : hissing ? session.elapsedMs / 1000 : 0;
    const message =
      stage === 'calibrating'
        ? t('breath.calibrating')
        : hissing
          ? t('breath.hissing')
          : session.waitingMs > CANT_HEAR_MS
            ? t('breath.cantHear')
            : t('breath.waiting');
    body = (
      <>
        <View style={styles.above}>
          {done && (
            <AppText variant="subtitle" center color={palette.textSecondary}>
              {t('breath.result.heading')}
            </AppText>
          )}
        </View>
        <AppText variant="display" center color={hissing || done ? palette.textPrimary : palette.textFaint} style={styles.timer}>
          {t('breath.seconds', { value: formatSeconds(seconds) })}
        </AppText>
        <View style={styles.below}>
          {done ? (
            <>
              <AppText variant="label" center color={session.result!.isNewBest ? palette.accent : palette.textSecondary}>
                {session.result!.isNewBest
                  ? t('breath.result.newBest')
                  : t('breath.result.bestSoFar', { seconds: formatSeconds(best ?? seconds) })}
              </AppText>
              {attempts.length > 1 && (
                <View style={styles.recent}>
                  <AppText variant="small" center color={palette.textFaint}>
                    {t('breath.result.recent')}
                  </AppText>
                  <AppText variant="body" center color={palette.textSecondary} numberOfLines={1} style={styles.recentList}>
                    {attempts
                      .slice(0, RECENT_SHOWN)
                      .map((a) => t('breath.seconds', { value: formatSeconds(a.seconds) }))
                      .join('  ·  ')}
                  </AppText>
                </View>
              )}
            </>
          ) : (
            <>
              <View style={styles.meter}>
                <ProgressBar progress={session.strength} height={6} />
              </View>
              <AppText variant="body" center color={palette.textSecondary} numberOfLines={2} style={styles.message}>
                {message}
              </AppText>
              {DIAGNOSTICS_AVAILABLE && (
                <AppText variant="caption" center color={palette.textFaint}>
                  {/* rules-ok: dev-only tuning readout, never shown in release builds */}
                  {`level ${session.debug.level.toFixed(4)} · zcr ${session.debug.zcr.toFixed(2)} · hf ${session.debug.hfRatio.toFixed(2)}`}
                </AppText>
              )}
            </>
          )}
        </View>
      </>
    );
  }

  return (
    <View style={styles.fill}>
      <View style={styles.center}>{body}</View>
      {/* room for two buttons in every stage, the main one always in the same place */}
      <View style={styles.footer}>
        {showIntro ? (
          <Button title={stage === 'intro' ? t('breath.intro.start') : t('common.tryAgain')} onPress={session.start} />
        ) : done ? (
          <>
            <Button title={t('breath.result.tryAgain')} onPress={session.start} />
            <Button title={t('breath.result.done')} variant="transparent" onPress={onDone} />
          </>
        ) : (
          <Button title={t('common.cancel')} variant="ghost" onPress={session.reset} />
        )}
      </View>
    </View>
  );
}

/** Button's own height */
const BUTTON_HEIGHT = 58;
/** body line height, for the two-line status slot */
const BODY_LINE = 24;

const styles = StyleSheet.create({
  fill: { flex: 1, paddingBottom: spacing.xl },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.lg },
  paragraph: { marginTop: spacing.md },
  // fixed slots around the timer, so it sits still whatever shows above and below it
  above: { height: 24, justifyContent: 'flex-end' },
  timer: { marginVertical: spacing.lg, fontVariant: ['tabular-nums'] },
  below: { height: 120 },
  meter: { alignSelf: 'stretch', marginHorizontal: spacing.xxl },
  message: { marginTop: spacing.md, height: BODY_LINE * 2 },
  recent: { marginTop: spacing.xl },
  recentList: { marginTop: spacing.xs },
  footer: { height: BUTTON_HEIGHT * 2 + spacing.sm, gap: spacing.sm },
});
