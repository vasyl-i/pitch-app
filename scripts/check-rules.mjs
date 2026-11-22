#!/usr/bin/env node
/**
 * Deterministic checks for the CLAUDE.md design-system and architecture rules,
 * so neither a person nor a model has to review them by eye.
 *
 *   node scripts/check-rules.mjs                 scan all of src/
 *   node scripts/check-rules.mjs a.tsx b.ts      check just these files
 *   node scripts/check-rules.mjs --hook          Claude Code PostToolUse hook:
 *                                                reads the hook JSON on stdin,
 *                                                checks the edited file, exits 2
 *                                                with the problems on stderr
 *
 * Prints `path:line  rule  message` and exits 1 when anything is found.
 * Silence a single line with a trailing `// rules-ok: <reason>`.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = join(ROOT, 'src');

/** layer -> layers it must never import from (app -> screens -> features -> entities -> shared) */
const FORBIDDEN_IMPORTS = {
  shared: ['entities', 'features', 'screens', 'app'],
  entities: ['features', 'screens', 'app'],
  features: ['screens', 'app'],
};

/** known, deliberate exceptions: file (relative to src) -> rule ids allowed there */
const ALLOW = {
  // analytics wires the subscription sink at startup; tracked as tech debt
  'shared/lib/analytics.ts': ['import-direction'],
  // the Today screen's own documented colour palette
  'screens/home/todayPalette.ts': ['hex-color'],
};

/** files that sit outside the rules entirely */
const EXEMPT = [/__tests__\//, /^screens\/dev\//, /^shared\/theme\//, /\.d\.ts$/];

const RULES = [
  {
    id: 'hex-color',
    // shared/ owns the palette and the primitives that read it
    applies: (f) => !f.startsWith('shared/'),
    test: (line) => /['"`]#[0-9a-fA-F]{3,8}['"`]/.test(line),
    message: 'hardcoded colour: use palette / whiteAlpha / blackAlpha / accentAlpha',
  },
  {
    id: 'font-style',
    applies: (f) => !f.startsWith('shared/'),
    test: (line) => /\bfont(Size|Family|Weight)\s*:/.test(line),
    message: 'font in a style: use <AppText variant weight> (style is for layout only)',
  },
  {
    id: 'upper-case',
    applies: (f) => f.endsWith('.tsx'),
    // capitalising one letter is fine; shouting a whole label is not
    test: (line) => /\.toUpperCase\(\)/.test(line) && !/charAt\(0\)\.toUpperCase|\[0\]\.toUpperCase/.test(line),
    message: 'sentence case everywhere: no .toUpperCase() on UI text',
  },
  {
    id: 'circle-icon',
    applies: (f) => f.endsWith('.tsx'),
    test: (line) => /IconBubble[^>]*name=["'][a-z-]+-circle(-outline)?["']/.test(line),
    message: 'IconBubble takes plain glyphs, not -circle variants',
  },
  {
    id: 'hardcoded-copy',
    applies: (f) => f.endsWith('.tsx'),
    test: (line) =>
      />\s*[A-Za-z][A-Za-z']+(?:[ ,.!?]+[A-Za-z']+)+[.!?]?\s*<\//.test(line) ||
      /\b(title|label|placeholder|subtitle|message|accessibilityLabel)="[A-Za-z][^"]*\s[^"]*"/.test(line),
    message: 'UI copy in code: add a key to locales/{en,uk,pt} and use t()',
  },
  {
    id: 'import-direction',
    applies: (f) => f.split('/')[0] in FORBIDDEN_IMPORTS,
    test: (line, f) => {
      const m = line.match(/from\s+['"]@\/(\w+)\//);
      return !!m && FORBIDDEN_IMPORTS[f.split('/')[0]].includes(m[1]);
    },
    message: 'import goes up a layer (app -> screens -> features -> entities -> shared)',
  },
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

function check(abs) {
  const rel = relative(SRC, abs).split(sep).join('/');
  if (rel.startsWith('..') || !/\.tsx?$/.test(rel) || EXEMPT.some((r) => r.test(rel))) return [];
  const allowed = ALLOW[rel] ?? [];
  const problems = [];
  readFileSync(abs, 'utf8').split('\n').forEach((line, i) => {
    const code = line.trim();
    if (code.startsWith('//') || code.startsWith('*') || code.startsWith('/*') || line.includes('rules-ok')) return;
    for (const r of RULES) {
      if (allowed.includes(r.id) || !r.applies(rel)) continue;
      if (r.test(line, rel)) problems.push(`src/${rel}:${i + 1}  ${r.id}  ${r.message}`);
    }
  });
  return problems;
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--hook') {
    let raw = '';
    for await (const chunk of process.stdin) raw += chunk;
    const file = JSON.parse(raw || '{}')?.tool_input?.file_path;
    if (!file || !existsSync(file)) return;
    const problems = check(resolve(file));
    if (problems.length) {
      process.stderr.write(`Project rule check (scripts/check-rules.mjs) found:\n${problems.join('\n')}\n`);
      process.exit(2);
    }
    return;
  }
  const files = args.length ? args.map((a) => resolve(a)) : walk(SRC);
  const problems = files.flatMap(check);
  if (problems.length) {
    console.log(problems.join('\n'));
    console.log(`\n${problems.length} rule violation(s)`);
    process.exit(1);
  }
  console.log(`rules ok (${files.length} files)`);
}

main();
