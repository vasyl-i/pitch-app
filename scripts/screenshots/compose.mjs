#!/usr/bin/env node
/**
 * Composes App Store screenshots (1242x2688): dark background, two-line
 * headline, and a raw simulator screenshot inside an iPhone frame.
 *
 *   node scripts/screenshots/compose.mjs <template.png> <rawDir> <outDir> [lang…]
 *
 * <template.png>  one of the existing framed store screenshots; the phone frame
 *                 (bezel + Dynamic Island) is cut out of it
 * <rawDir>        <rawDir>/<lang>/<n>-<screen>.png from capture.sh
 * <outDir>        writes <outDir>/<storeLocale>/0<n>-<screen>.png
 *
 * Needs ImageMagick 7 (`magick`). Geometry below is measured on the
 * 1242x2688 template.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const [template, rawDir, outDir, ...only] = process.argv.slice(2);
if (!template || !rawDir || !outDir) {
  console.error('usage: compose.mjs <template.png> <rawDir> <outDir> [lang…]');
  process.exit(1);
}

const W = 1242;
const H = 2688;
const BG = '#111111';
const SCREEN = { x: 173, y: 501, w: 895, h: 1935, r: 120 };
const ISLAND = { x: 489, y: 523, w: 270, h: 80 };
const HEADLINE = { top: 168, size: 74, lineGap: 90, maxWidth: 1100 };
const FONTS = {
  latin: join(root, 'assets/fonts/Satoshi-Bold.ttf'),
  cyrillic: join(root, 'assets/fonts/Manrope-Bold.ttf'),
};

const headlines = JSON.parse(readFileSync(join(here, 'headlines.json'), 'utf8'));
const screens = headlines._screens;
const magick = (...args) => execFileSync('magick', args, { encoding: 'utf8' });

// 1. the frame: template with the screen cut out and the headline band blanked
const work = join(outDir, '.frame');
mkdirSync(work, { recursive: true });
const frame = join(work, 'frame.png');
const island = join(work, 'island.png');
magick(
  template,
  '(', '-size', `${W}x${H}`, 'xc:white', '-fill', 'black',
  '-draw', `roundrectangle ${SCREEN.x},${SCREEN.y} ${SCREEN.x + SCREEN.w - 1},${SCREEN.y + SCREEN.h - 1} ${SCREEN.r},${SCREEN.r}`, ')',
  '-alpha', 'off', '-compose', 'CopyOpacity', '-composite',
  '-compose', 'over', '-fill', BG, '-draw', `rectangle 0,0 ${W},${SCREEN.y - 40}`,
  frame,
);
// the Dynamic Island, cut from the template as a pill so it sits on top of any screen
magick(
  template, '-crop', `${ISLAND.w}x${ISLAND.h}+${ISLAND.x}+${ISLAND.y}`, '+repage',
  '(', '-size', `${ISLAND.w}x${ISLAND.h}`, 'xc:black', '-fill', 'white',
  '-draw', `roundrectangle 1,4 ${ISLAND.w - 2},${ISLAND.h - 5} ${(ISLAND.h - 8) / 2},${(ISLAND.h - 8) / 2}`, ')',
  '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', island,
);

const textWidth = (font, size, text) => Number(magick('-font', font, '-pointsize', String(size), `label:${text}`, '-format', '%w', 'info:'));

let missing = 0;
for (const [lang, entry] of Object.entries(headlines)) {
  if (lang.startsWith('_') || (only.length && !only.includes(lang))) continue;
  const font = lang === 'uk' ? FONTS.cyrillic : FONTS.latin;
  const dest = join(outDir, entry.storeLocale);
  mkdirSync(dest, { recursive: true });

  screens.forEach((screen, i) => {
    const raw = join(rawDir, lang, `${i + 1}-${screen}.png`);
    if (!existsSync(raw)) {
      console.warn(`missing ${raw}`);
      missing++;
      return;
    }
    const lines = entry.lines[i].split('\n');
    const widest = Math.max(...lines.map((l) => textWidth(font, HEADLINE.size, l)));
    const size = Math.floor(HEADLINE.size * Math.min(1, HEADLINE.maxWidth / widest));
    const text = lines.flatMap((line, n) => [
      '-annotate', `+0+${HEADLINE.top + n * HEADLINE.lineGap * (size / HEADLINE.size)}`, line,
    ]);
    magick(
      '-size', `${W}x${H}`, `xc:${BG}`,
      '(', raw, '-resize', `${SCREEN.w}x`, '-gravity', 'north', '-crop', `${SCREEN.w}x${SCREEN.h}+0+0`, '+repage', ')',
      '-gravity', 'northwest', '-geometry', `+${SCREEN.x}+${SCREEN.y}`, '-composite',
      frame, '-geometry', '+0+0', '-composite',
      island, '-geometry', `+${ISLAND.x}+${ISLAND.y}`, '-composite',
      // headline: white fading to grey left → right, like the originals
      '(', '-size', `${W}x${SCREEN.y - 40}`, '-define', 'gradient:direction=east', 'gradient:#FFFFFF-#A8A8A8',
      '(', '-size', `${W}x${SCREEN.y - 40}`, 'xc:black', '-gravity', 'north', '-font', font, '-pointsize', String(size), '-fill', 'white', ...text, ')',
      '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', ')',
      '-compose', 'over', '-gravity', 'northwest', '-geometry', '+0+0', '-composite',
      '-alpha', 'off', '-depth', '8',
      join(dest, `0${i + 1}-${screen}.png`),
    );
  });
  console.log(`${lang} → ${dest}`);
}
if (missing) console.warn(`${missing} raw screenshots missing`);
