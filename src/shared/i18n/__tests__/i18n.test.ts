import assert from 'node:assert/strict';
import test from 'node:test';
import { changeLanguage, i18n, resolveLanguage } from '../i18n';
import { englishText, localizeContent } from '../content';
import { en } from '../locales/en';
import { uk, ukContent } from '../locales/uk';
import { pt, ptContent } from '../locales/pt';
import { es, esContent } from '../locales/es';
import { fr, frContent } from '../locales/fr';
import { de, deContent } from '../locales/de';
import { it, itContent } from '../locales/it';
import { nl, nlContent } from '../locales/nl';
import { pl, plContent } from '../locales/pl';
import { tr, trContent } from '../locales/tr';
import { sv, svContent } from '../locales/sv';
import { da, daContent } from '../locales/da';
import { nb, nbContent } from '../locales/nb';
import { cs, csContent } from '../locales/cs';
import { ro, roContent } from '../locales/ro';
import { id, idContent } from '../locales/id';
import { ptBR, ptBRContent } from '../locales/ptBR';
import type { ContentOverlay } from '../types';
import { exercises, isSong } from '../../../entities/exercise/library';
import { EXERCISE_CATEGORIES } from '../../../entities/exercise/categories';
import { CATALOG } from '../../../features/learning/lib/catalog';
import { SKILL_TREE } from '../../../features/learning/lib/skillTree';
import { PREMIUM_BENEFITS } from '../../../features/subscription/model/benefits';
import { MONTHLY_PLAN, WEEKLY_PLAN, YEARLY_PLAN } from '../../../features/subscription/model/plans';

type Tree = { [key: string]: string | Tree };

/** flatten to dotted keys, folding CLDR plural suffixes onto their base key */
function leaves(tree: Tree, prefix = ''): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      const base = path.replace(/_(zero|one|two|few|many|other)$/, '');
      out.set(base, [...(out.get(base) ?? []), value]);
    } else {
      for (const [k, v] of leaves(value, path)) out.set(k, [...(out.get(k) ?? []), ...v]);
    }
  }
  return out;
}

const placeholders = (values: string[]) =>
  [...new Set(values.flatMap((v) => [...v.matchAll(/\{\{(\w+)(?:,[^}]*)?\}\}/g)].map((m) => m[1])))].sort();

const CATALOGS: [string, Tree, ContentOverlay][] = [
  ['uk', uk as unknown as Tree, ukContent],
  ['pt', pt as unknown as Tree, ptContent],
  ['es', es as unknown as Tree, esContent],
  ['fr', fr as unknown as Tree, frContent],
  ['de', de as unknown as Tree, deContent],
  ['it', it as unknown as Tree, itContent],
  ['nl', nl as unknown as Tree, nlContent],
  ['pl', pl as unknown as Tree, plContent],
  ['tr', tr as unknown as Tree, trContent],
  ['sv', sv as unknown as Tree, svContent],
  ['da', da as unknown as Tree, daContent],
  ['nb', nb as unknown as Tree, nbContent],
  ['cs', cs as unknown as Tree, csContent],
  ['ro', ro as unknown as Tree, roContent],
  ['id', id as unknown as Tree, idContent],
  ['ptBR', ptBR as unknown as Tree, ptBRContent],
];

test('phone language decides: the same language when supported, English otherwise', () => {
  assert.equal(resolveLanguage('uk'), 'uk');
  assert.equal(resolveLanguage('UK'), 'uk');
  assert.equal(resolveLanguage('pt'), 'pt');
  assert.equal(resolveLanguage('pt', 'PT'), 'pt');
  assert.equal(resolveLanguage('pt', 'BR'), 'ptBR');
  assert.equal(resolveLanguage('ptBR'), 'en');
  assert.equal(resolveLanguage('en'), 'en');
  assert.equal(resolveLanguage('pl'), 'pl');
  assert.equal(resolveLanguage('no'), 'nb');
  assert.equal(resolveLanguage('nn'), 'nb');
  assert.equal(resolveLanguage('ru'), 'en');
  assert.equal(resolveLanguage(null), 'en');
  assert.equal(resolveLanguage(undefined), 'en');
});

for (const [lang, catalog] of CATALOGS) {
  test(`${lang} catalog has every English key with the same placeholders`, () => {
    const enLeaves = leaves(en as unknown as Tree);
    const langLeaves = leaves(catalog);
    for (const [key, values] of enLeaves) {
      const langValues = langLeaves.get(key);
      assert.ok(langValues, `missing ${lang} key: ${key}`);
      // `count` may be implied by the plural form rather than printed
      const expected = placeholders(values).filter((p) => p !== 'count');
      const actual = placeholders(langValues).filter((p) => p !== 'count');
      assert.deepEqual(actual, expected, `placeholder mismatch in ${lang} ${key}`);
    }
    for (const key of langLeaves.keys()) assert.ok(enLeaves.has(key), `stale ${lang} key: ${key}`);
  });
}

test('Portuguese copy avoids ª / º — Satoshi has no glyphs for them', () => {
  for (const [lang, catalog, overlay] of CATALOGS.filter(([l]) => l === 'pt' || l === 'ptBR')) {
    const strings = [...leaves(catalog).values()].flat();
    const content = Object.values(overlay).flatMap((g) => Object.values(g).flatMap((f) => Object.values(f)));
    for (const s of [...strings, ...content]) assert.ok(!/[ªº]/.test(s), `ª/º in ${lang} copy: ${s}`);
  }
});

test('every piece of domain content has a translated overlay', () => {
  const groups: [string, { id: string; fields: string[] }[]][] = [
    ['exercise', exercises.map((e) => ({
      id: e.id,
      fields: [...(isSong(e) ? [] : ['title']), 'source', ...(e.hint ? ['hint'] : [])],
    }))],
    ['exerciseCategory', EXERCISE_CATEGORIES.map((c) => ({ id: c.id, fields: ['label', 'tagline'] }))],
    ['skillTree', SKILL_TREE.map((n) => ({ id: n.id, fields: ['title'] }))],
    ['earExercise', CATALOG.filter((a) => a.kind === 'ear').map((a) => ({ id: a.id, fields: ['title', 'tagline'] }))],
    ['premiumBenefit', PREMIUM_BENEFITS.map((b) => ({ id: b.feature, fields: ['title', 'detail'] }))],
    ['plan', [WEEKLY_PLAN, MONTHLY_PLAN, YEARLY_PLAN].map((p) => ({ id: p.id, fields: ['name'] }))],
  ];
  for (const [lang, , overlay] of CATALOGS) {
    for (const [group, items] of groups) {
      for (const { id, fields } of items) {
        for (const field of fields) {
          assert.ok(overlay[group]?.[id]?.[field], `missing ${lang} content: ${group}.${id}.${field}`);
        }
      }
    }
  }
});

test('song titles are never translated', () => {
  for (const [lang, , overlay] of CATALOGS) {
    for (const song of exercises.filter(isSong)) {
      assert.equal(overlay.exercise?.[song.id]?.title, undefined, `${lang} song title translated: ${song.id}`);
    }
  }
});

test('the lowercase formatter keeps English mid-sentence labels lower-case', () => {
  assert.equal(
    i18n.t('learning.coach.improving', { skill: 'Pitch accuracy' }),
    "You're becoming noticeably more consistent in pitch accuracy."
  );
});

test('content and plurals follow the active language', async () => {
  try {
    assert.equal(exercises.find((e) => e.id === 'c-major-scale')?.title, 'C major scale');
    await i18n.changeLanguage('uk');
    assert.equal(exercises.find((e) => e.id === 'c-major-scale')?.title, 'Гама до мажор');
    assert.equal(exercises.find((e) => e.id === 'twinkle')?.title, 'Twinkle, Twinkle, Little Star');
    assert.equal(CATALOG.find((a) => a.id === 'twinkle')?.title, 'Twinkle, Twinkle, Little Star');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 1 }), '1 вправа');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 3 }), '3 вправи');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 5 }), '5 вправ');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 21 }), '21 вправа');

    await changeLanguage('pt');
    assert.equal(exercises.find((e) => e.id === 'c-major-scale')?.title, 'Escala de Dó maior');
    assert.equal(exercises.find((e) => e.id === 'twinkle')?.title, 'Twinkle, Twinkle, Little Star');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 1 }), '1 exercício');
    // European Portuguese: zero is plural (Brazilian `pt` rules would say "0 exercício")
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 0 }), '0 exercícios');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 5 }), '5 exercícios');

    // Brazilian Portuguese: zero is singular
    await changeLanguage('ptBR');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 0 }), '0 exercício');
    assert.equal(i18n.t('profile.weekly.exerciseCount', { count: 5 }), '5 exercícios');
  } finally {
    await i18n.changeLanguage('en');
  }
});

test('content copied at load keeps English as its fallback, whatever language was active', async () => {
  try {
    // modules may load after the saved language is applied (inline requires)
    await i18n.changeLanguage('uk');
    const [scale] = localizeContent('exercise', [{ id: 'c-major-scale', title: 'C major scale' }], (e) => e.id, ['title']);
    const [copy] = localizeContent('exercise', [{ id: scale.id, title: englishText(scale, 'title') }], (e) => e.id, ['title']);
    assert.equal(copy.title, 'Гама до мажор');

    await i18n.changeLanguage('en');
    assert.equal(scale.title, 'C major scale');
    assert.equal(copy.title, 'C major scale');
  } finally {
    await i18n.changeLanguage('en');
  }
});
