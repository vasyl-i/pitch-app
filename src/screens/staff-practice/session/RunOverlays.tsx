import { Linking, StyleSheet, View } from 'react-native';
import { useTakePlayback, type PhraseSummary } from '@/features/staff-practice';
import { AppText, Button, useBottomInset } from '@/shared/ui';
import { palette, spacing } from '@/shared/theme';
import { useTranslation } from '@/shared/i18n';
import { PhraseSummaryCard } from '../PhraseSummaryCard';

interface Action {
  title: string;
  onPress: () => void;
}

/**
 * A card laid over the always-mounted canvas. It fills the screen absolutely,
 * which skips the Screen's bottom padding, so it keeps clear of the home
 * indicator / nav bar itself.
 */
export function Overlay({ children }: { children: React.ReactNode }) {
  const bottomInset = useBottomInset();
  return <View style={[styles.overlay, { paddingBottom: bottomInset }]}>{children}</View>;
}

/** the run heard no voice: try again, or leave (skip the step, when guided) */
export function NoInputOverlay({ onRetry, exits }: { onRetry: () => void; exits: Action[] }) {
  const { t } = useTranslation();
  return (
    <Overlay>
      <AppText variant="body" center>
        {t('staff.noInputTitle')}
      </AppText>
      <AppText variant="caption" color={palette.textSecondary} center style={styles.body}>
        {t('staff.noInputBody')}
      </AppText>
      <View style={styles.actions}>
        <Button title={t('common.tryAgain')} onPress={onRetry} />
        {exits.map((a) => (
          <Button key={a.title} title={a.title} variant="ghost" onPress={a.onPress} />
        ))}
      </View>
    </Overlay>
  );
}

/** the run couldn't start: why, and every way out (Settings first when the mic was denied) */
export function ErrorOverlay({ message, micDenied, onRetry, exits }: { message: string | null; micDenied: boolean; onRetry: () => void; exits: Action[] }) {
  const { t } = useTranslation();
  return (
    <Overlay>
      <AppText variant="body" center>
        {message ?? t('staff.couldNotStart')}
      </AppText>
      <View style={styles.actions}>
        {micDenied && <Button title={t('common.openSettings')} onPress={() => void Linking.openSettings()} />}
        <Button title={t('common.tryAgain')} variant={micDenied ? 'ghost' : 'primary'} onPress={onRetry} />
        {exits.map((a) => (
          <Button key={a.title} title={a.title} variant="ghost" onPress={a.onPress} />
        ))}
      </View>
    </Overlay>
  );
}

/** the round's result and where to go from it */
export function RoundSummaryOverlay({ summary, roundLabel, title, meta, primary, secondary, onClose, onShare }: {
  summary: PhraseSummary;
  roundLabel?: string;
  title: string;
  meta: string;
  primary: Action;
  secondary: Action;
  onClose: () => void;
  onShare: () => void;
}) {
  // lives with the card: leaving the results (next round, sing again) stops the playback
  const take = useTakePlayback();
  return (
    <Overlay>
      <PhraseSummaryCard
        summary={summary}
        roundLabel={roundLabel}
        title={title}
        meta={meta}
        primary={primary}
        secondary={secondary}
        onClose={onClose}
        onShare={onShare}
        listen={take.available ? take : undefined}
      />
    </Overlay>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, flex: 1, justifyContent: 'center', paddingHorizontal: spacing.xl },
  body: { marginTop: spacing.sm },
  actions: { marginTop: spacing.lg, gap: spacing.md },
});
