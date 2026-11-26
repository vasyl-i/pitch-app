import { useMemo, type ComponentProps } from 'react';
import { StaticPitchCanvas, type Playhead } from '@/features/pitch-visualization';
import { CLOSE_CENTS } from '@/shared/lib/music';
import { useTranslation } from '@/shared/i18n';
import type { NoteResult } from '@/entities/exercise';
import { useStaffStore } from '../model/staffStore';
import { centsColor, liveMidi, liveTrail, shownNoteText, tipText } from '../model/livePitchDisplay';

type CanvasProps = ComponentProps<typeof StaticPitchCanvas>;

/**
 * A note counts as sung — its pill fills in — when the singer was on it, near
 * enough to have shown green: the same lenient line as the live colour, not
 * the grade's "perfect".
 */
export function sungWell(result: NoteResult): boolean {
  return result.verdict !== 'missed' && Math.abs(result.medianCents) <= CLOSE_CENTS;
}

/** the session store's playhead, for the canvas to follow without re-rendering on every tick */
const playhead: Playhead = {
  position: () => useStaffStore.getState().position,
  updatedAt: () => useStaffStore.getState().positionUpdatedAt,
  subscribe: (listener) => useStaffStore.subscribe(listener),
};

/**
 * Staff-practice's piano roll. Sung notes come from the session store and
 * re-render the canvas (not the whole screen around it); the playhead
 * re-renders it only when it reaches another note or page; the live pitch and
 * the sung trail come as shared values and re-render nothing.
 */
export function PracticeCanvas({ demoNoteCount, ...props }: Omit<CanvasProps, 'live' | 'playhead' | 'sungNotes' | 'previewLabel' | 'listen'> & {
  /** how many of the notes the listen step sounds (see `Exercise.demoNoteCount`); all when absent */
  demoNoteCount?: number;
}) {
  const { t } = useTranslation();
  const noteResults = useStaffStore((s) => s.noteResults);
  const sungNotes = useMemo(
    () => new Set(Object.values(noteResults).filter(sungWell).map((r) => r.noteIndex)),
    [noteResults],
  );
  const listening = useStaffStore((s) => s.status === 'listen');
  const listen = useMemo(
    () => (listening ? { label: t('staff.listenNote'), count: demoNoteCount ?? Infinity } : undefined),
    [listening, demoNoteCount, t],
  );
  // stable across renders (but not languages): the canvas reads these on the UI thread
  const live = useMemo(
    () => ({ trail: liveTrail, midi: liveMidi, color: centsColor, noteText: shownNoteText, labelColor: centsColor, tip: { text: tipText, variants: [t('staff.tip.higher'), t('staff.tip.lower')] } }),
    [t],
  );
  return <StaticPitchCanvas {...props} previewLabel={t('staff.previewNote')} listen={listen} live={live} playhead={playhead} sungNotes={sungNotes} />;
}
