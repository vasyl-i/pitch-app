import { useMemo, type ComponentProps } from 'react';
import { StaticPitchCanvas } from '@/features/pitch-visualization';
import { CLOSE_CENTS } from '@/shared/lib/music';
import { useTranslation } from '@/shared/i18n';
import type { NoteResult } from '@/entities/exercise';
import { useStaffStore } from '../model/staffStore';
import { centsColor, liveMidi, shownNoteText, tipText } from '../model/livePitchDisplay';

type CanvasProps = ComponentProps<typeof StaticPitchCanvas>;

/**
 * A note counts as sung — its pill fills in — when the singer was on it, near
 * enough to have shown green: the same lenient line as the live colour, not
 * the grade's "perfect".
 */
export function sungWell(result: NoteResult): boolean {
  return result.verdict !== 'missed' && Math.abs(result.medianCents) <= CLOSE_CENTS;
}

/**
 * Staff-practice's piano roll. The trail, playhead and sung notes come from
 * the session store and re-render the canvas (not the whole screen around it)
 * ~10 times a second; the live pitch comes as shared values and re-renders
 * nothing.
 */
export function PracticeCanvas(props: Omit<CanvasProps, 'trail' | 'live' | 'currentTime' | 'sungNotes'>) {
  const { t } = useTranslation();
  const trail = useStaffStore((s) => s.trail);
  const position = useStaffStore((s) => s.position);
  const noteResults = useStaffStore((s) => s.noteResults);
  const sungNotes = useMemo(
    () => new Set(Object.values(noteResults).filter(sungWell).map((r) => r.noteIndex)),
    [noteResults],
  );
  // stable across renders (but not languages): the canvas reads these on the UI thread
  const live = useMemo(
    () => ({ midi: liveMidi, color: centsColor, noteText: shownNoteText, labelColor: centsColor, tip: { text: tipText, variants: [t('staff.tip.higher'), t('staff.tip.lower')] } }),
    [t],
  );
  return <StaticPitchCanvas {...props} trail={trail} live={live} currentTime={position} sungNotes={sungNotes} />;
}
