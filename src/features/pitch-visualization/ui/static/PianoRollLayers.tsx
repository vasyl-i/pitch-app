import { memo } from 'react';
import { Group, Line, Path, Rect, RoundedRect, Text as SkiaText, vec, type SkFont } from '@shopify/react-native-skia';
import { blackAlpha, palette, whiteAlpha } from '@/shared/theme';
import { LABEL_MARGIN, type PianoRollLayout } from './usePianoRollLayout';
import type { TargetRect } from './useTargetRects';
import type { SharedValue } from 'react-native-reanimated';
import type { SkPath } from '@shopify/react-native-skia';
import type { BandPaths } from './useTrailPaths';

const WHITE_KEY_BG = whiteAlpha(0.04);
const BLACK_KEY_BG = blackAlpha(0.15);
const ROW_LINE = whiteAlpha(0.06);
const BEAT_LINE = whiteAlpha(0.08);
const BAR_LINE = whiteAlpha(0.18);
const LABEL = whiteAlpha(0.25);
const C_LABEL = whiteAlpha(0.45);

/**
 * Row stripes, note names and beat lines: fixed for a layout, so memoised —
 * the canvas re-renders with the trail and must not rebuild these hundred-odd
 * nodes each time.
 */
export const PianoRollGrid = memo(function PianoRollGrid({ rows, beatLines, W, H, semiH, font }: {
  rows: PianoRollLayout['rows'];
  beatLines: PianoRollLayout['beatLines'];
  W: number;
  H: number;
  semiH: number;
  font: SkFont | null;
}) {
  return (
    <>
      {rows.map((row, i) => (
        <Group key={`row${i}`}>
          <Rect x={LABEL_MARGIN} y={row.y} width={W - LABEL_MARGIN} height={row.height} color={row.isBlack ? BLACK_KEY_BG : WHITE_KEY_BG} />
          <Line p1={vec(LABEL_MARGIN, row.y + row.height)} p2={vec(W, row.y + row.height)} color={row.isC ? BAR_LINE : ROW_LINE} strokeWidth={row.isC ? 1 : 0.5} />
        </Group>
      ))}
      {/* note names on the left: white keys only, unless rows are tall enough */}
      {font &&
        rows.map((row, i) =>
          row.isBlack && semiH < 18 ? null : (
            <SkiaText key={`lbl${i}`} x={4} y={row.y + row.height / 2 + 4} text={row.label} font={font} color={row.isC ? C_LABEL : LABEL} />
          ),
        )}
      {beatLines.map((bl, i) => (
        <Line key={`bl${i}`} p1={vec(bl.x, 0)} p2={vec(bl.x, H)} color={bl.isBar ? BAR_LINE : BEAT_LINE} strokeWidth={bl.isBar ? 1 : 0.5} />
      ))}
    </>
  );
});

/** beat and bar lines, apart from the grid so they can scroll with the notes */
export const BeatLines = memo(function BeatLines({ beatLines, H }: { beatLines: PianoRollLayout['beatLines']; H: number }) {
  return (
    <>
      {beatLines.map((bl, i) => (
        <Line key={`bl${i}`} p1={vec(bl.x, 0)} p2={vec(bl.x, H)} color={bl.isBar ? BAR_LINE : BEAT_LINE} strokeWidth={bl.isBar ? 1 : 0.5} />
      ))}
    </>
  );
});

/** horizontal breathing room inside a note pill, each side */
const LABEL_PAD = 8;
/** a pill shorter than this has no room for a label */
const MIN_LABEL_HEIGHT = 14;
const PILL = palette.notePill;
/** an unsung pill: a faint fill inside its outline */
const PILL_EMPTY = whiteAlpha(0.1);
const PILL_EMPTY_ACTIVE = whiteAlpha(0.22);
const PILL_STROKE = 1.5;
/**
 * A sung pill's glow: concentric translucent pills, widest and faintest
 * first. Never a GPU blur — on this canvas blur was the worst frame-rate cost.
 */
const SUNG_GLOW = [
  { spread: 12, opacity: 0.05 },
  { spread: 8, opacity: 0.08 },
  { spread: 5, opacity: 0.14 },
  { spread: 2.5, opacity: 0.22 },
] as const;
/** between the note's name and its sound */
const LABEL_GAP = 6;

/**
 * The narrowest pill that still holds its note's name and sound side by side
 * (see TargetBlocks): what the roll widens its notes to, scrolling if need be.
 */
export function labelledPillWidth(label: string, syllable: string | null, noteFont: SkFont, sylFont: SkFont | null): number {
  const noteW = noteFont.measureText(label).width;
  const sylW = syllable && sylFont ? sylFont.measureText(syllable).width : 0;
  return LABEL_PAD * 2 + noteW + (sylW ? LABEL_GAP + sylW : 0);
}
/** the note's name on a filled pill, where the pill's own colour would vanish */
const NOTE_NAME_ON_FILL = blackAlpha(0.55);

/**
 * The target notes as pills; re-rendered only when the active note or the
 * sung set changes. A note sung well is filled; one not (yet) sung is an
 * outline over a faint fill. Each pill names its note (small, bold, in the
 * pill's colour) and the sound to sing it on (white), centred. A pill too
 * narrow for both keeps the sound: the pitch is already shown by its height,
 * the syllable is shown nowhere else.
 */
export const TargetBlocks = memo(function TargetBlocks({ rects, font, fontFor, noteFont, showLabels, muted = false }: {
  rects: TargetRect[];
  /** the sound to sing ("la", "brr") */
  font: SkFont | null;
  /** the font that can draw `text` (Cyrillic syllables need the fallback face) */
  fontFor: (text: string) => SkFont | null;
  /** the note's name ("C4"): smaller and bolder, so it never reads as a sound to sing */
  noteFont: SkFont | null;
  showLabels: boolean;
  /** only being listened to: greyed out like a preview, its note names and sounds still shown */
  muted?: boolean;
}) {
  return (
    <>
      {rects.map((r, i) => {
        const radius = Math.min(r.height, r.width) / 2;
        const fill = muted ? (r.active ? PREVIEW_FILL_ACTIVE : PREVIEW_FILL) : r.sung ? PILL : r.active ? PILL_EMPTY_ACTIVE : PILL_EMPTY;
        const room = r.width - LABEL_PAD * 2;
        const half = PILL_STROKE / 2;
        const labelled = showLabels && !!font && r.height >= MIN_LABEL_HEIGHT;
        const sylFont = labelled && r.syllable ? (fontFor(r.syllable) ?? font) : null;
        const sylW = sylFont && r.syllable ? sylFont.measureText(r.syllable).width : 0;
        const noteW = labelled && noteFont ? noteFont.measureText(r.label).width : 0;
        // both if they fit, else the sound (shown nowhere else), else the name
        const showBoth = !!sylFont && !!noteFont && noteW + LABEL_GAP + sylW <= room;
        const showSyl = !!sylFont && (showBoth || sylW <= room);
        const showNote = !!noteFont && labelled && (showBoth || (!sylFont && noteW <= room));
        const total = (showNote ? noteW : 0) + (showBoth ? LABEL_GAP : 0) + (showSyl ? sylW : 0);
        const left = r.x + (r.width - total) / 2;
        const midY = r.y + r.height / 2;
        return (
          <Group key={i}>
            {r.sung &&
              SUNG_GLOW.map(({ spread, opacity }) => (
                <RoundedRect
                  key={spread}
                  x={r.x - spread}
                  y={r.y - spread}
                  width={r.width + spread * 2}
                  height={r.height + spread * 2}
                  r={radius + spread}
                  color={PILL}
                  opacity={opacity}
                />
              ))}
            {r.active && <RoundedRect x={r.x - 4} y={r.y - 4} width={r.width + 8} height={r.height + 8} r={radius + 4} color={muted ? MUTED_GLOW : PILL} opacity={0.18} />}
            {/* sung: filled; not yet: a faint fill. Both carry the outline */}
            <RoundedRect x={r.x} y={r.y} width={r.width} height={r.height} r={radius} color={fill} />
            <RoundedRect
              x={r.x + half}
              y={r.y + half}
              width={Math.max(0, r.width - PILL_STROKE)}
              height={Math.max(0, r.height - PILL_STROKE)}
              r={Math.max(0, radius - half)}
              color={muted ? PREVIEW_STROKE : PILL}
              style="stroke"
              strokeWidth={PILL_STROKE}
            />
            {showNote && noteFont && (
              <SkiaText x={left} y={midY + noteFont.getSize() * 0.35} text={r.label} font={noteFont} color={muted ? PREVIEW_TEXT : r.sung ? NOTE_NAME_ON_FILL : PILL} />
            )}
            {showSyl && sylFont && r.syllable && (
              <SkiaText
                x={left + (showNote ? noteW + LABEL_GAP : 0)}
                y={midY + sylFont.getSize() * 0.35}
                text={r.syllable}
                font={sylFont}
                color={muted ? MUTED_SYLLABLE : r.sung ? palette.ink : whiteAlpha(0.92)}
              />
            )}
          </Group>
        );
      })}
    </>
  );
});

/** a preview pill: grey, so it never reads as a note to sing; a little brighter while it sounds */
const PREVIEW_FILL = whiteAlpha(0.06);
const PREVIEW_FILL_ACTIVE = whiteAlpha(0.14);
const PREVIEW_STROKE = whiteAlpha(0.28);
const PREVIEW_TEXT = whiteAlpha(0.5);
/** a muted pill keeps its sound readable, and a grey glow while it plays */
const MUTED_SYLLABLE = whiteAlpha(0.7);
const MUTED_GLOW = whiteAlpha(0.6);
/** between a pill and the tag over it: clear of the playing note's 4px glow too */
const TAG_GAP = 10;

/** A word over one note's pill, centred: which note the listen step wants listened to. */
export const NoteTag = memo(function NoteTag({ x, width, top, text, font }: {
  /** the pill's left edge and width */
  x: number;
  width: number;
  /** the pill's top edge */
  top: number;
  text: string;
  font: SkFont;
}) {
  const textW = font.measureText(text).width;
  // on a very short roll the tag stays on the canvas rather than off its top
  return <SkiaText x={x + (width - textW) / 2} y={Math.max(font.getSize(), top - TAG_GAP)} text={text} font={font} color={MUTED_SYLLABLE} />;
});

/** the narrowest preview pill that still holds its label */
export function previewPillWidth(label: string, font: SkFont): number {
  return LABEL_PAD * 2 + font.measureText(label).width;
}

/** Notes only to listen to (the next key's first note), greyed out and labelled as a preview. */
export const PreviewBlocks = memo(function PreviewBlocks({ rects, label, font, fontFor }: {
  rects: TargetRect[];
  label: string;
  font: SkFont | null;
  /** the font that can draw `text` (a Cyrillic label needs the fallback face) */
  fontFor: (text: string) => SkFont | null;
}) {
  const labelFont = font && label ? (fontFor(label) ?? font) : null;
  const labelW = labelFont ? labelFont.measureText(label).width : 0;
  return (
    <>
      {rects.map((r) => {
        const radius = Math.min(r.height, r.width) / 2;
        const half = PILL_STROKE / 2;
        const showLabel = r.height >= MIN_LABEL_HEIGHT && labelW <= r.width - LABEL_PAD * 2;
        return (
          <Group key={r.x}>
            <RoundedRect x={r.x} y={r.y} width={r.width} height={r.height} r={radius} color={r.active ? PREVIEW_FILL_ACTIVE : PREVIEW_FILL} />
            <RoundedRect
              x={r.x + half}
              y={r.y + half}
              width={Math.max(0, r.width - PILL_STROKE)}
              height={Math.max(0, r.height - PILL_STROKE)}
              r={Math.max(0, radius - half)}
              color={PREVIEW_STROKE}
              style="stroke"
              strokeWidth={PILL_STROKE}
            />
            {showLabel && labelFont && (
              <SkiaText x={r.x + (r.width - labelW) / 2} y={r.y + r.height / 2 + labelFont.getSize() * 0.35} text={label} font={labelFont} color={PREVIEW_TEXT} />
            )}
          </Group>
        );
      })}
    </>
  );
});

/** the sung trail in the guide's two colours: green near the note, blue elsewhere; built on the UI thread */
export function GuideTrailPaths({ paths }: {
  /** the open chunk and the closed ones in view (see useLiveTrailPaths) */
  paths: { close: SharedValue<SkPath>; far: SharedValue<SkPath>; settledClose: SharedValue<SkPath>; settledFar: SharedValue<SkPath> };
}) {
  return (
    <>
      <Path path={paths.settledFar} color={palette.pitchFar} style="stroke" strokeWidth={3} strokeCap="round" strokeJoin="round" />
      <Path path={paths.far} color={palette.pitchFar} style="stroke" strokeWidth={3} strokeCap="round" strokeJoin="round" />
      <Path path={paths.settledClose} color={palette.pitchClose} style="stroke" strokeWidth={3} strokeCap="round" strokeJoin="round" />
      <Path path={paths.close} color={palette.pitchClose} style="stroke" strokeWidth={3} strokeCap="round" strokeJoin="round" />
    </>
  );
}

const BANDS: { key: keyof BandPaths; color: string; width: number }[] = [
  { key: 'gray', color: whiteAlpha(0.4), width: 2.5 },
  { key: 'yellow', color: palette.warning, width: 3 },
  { key: 'orange', color: palette.caution, width: 3 },
  { key: 'red', color: palette.danger, width: 3 },
  { key: 'lime', color: palette.accent, width: 3 },
];

/** the sung trail, a stroke per accuracy band (best drawn last, on top) */
export function TrailPaths({ paths }: { paths: BandPaths }) {
  return (
    <>
      {BANDS.map((b) => (
        <Path key={b.key} path={paths[b.key]} color={b.color} style="stroke" strokeWidth={b.width} strokeCap="round" strokeJoin="round" />
      ))}
    </>
  );
}
