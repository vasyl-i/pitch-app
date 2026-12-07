#!/usr/bin/env node
/**
 * Store listing text and screenshots for both stores, kept in store/listings/<locale>.json
 * (locale = App Store code, see STORE_LOCALES in lib.mjs).
 *
 *   npm run store:listings -- pull                      # read-only: save every live listing to store/listings
 *   npm run store:listings -- push --locales de-DE,it   # upload text for these locales
 *   npm run store:listings -- push --locales ... --screenshots ~/Desktop/PitchGymScreenshots
 *                                                       # …and replace their screenshots with <dir>/<locale>/*.png
 *   add --dry-run to push to check the files and see the plan without changing anything
 *
 * App Store: name/subtitle/privacy URL go on the editable app info; description, keywords,
 * promotional text and URLs on the App Store version in app.json (created if missing, like
 * submit-ios-review.mjs does). Screenshots are 1242x2688 (6.5" display set).
 * Google Play: title, short and full description; phone screenshots are padded to 2:1
 * (Play rejects a longer side more than twice the shorter one). Play listing edits are
 * committed on their own and reviewed by Google.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { appVersion, argValue, ascClient, fail, playClient, playLocale, STORE_LOCALES } from './lib.mjs';

const DIR = 'store/listings';
const argv = process.argv.slice(2);
const COMMAND = argv[0];
const DRY_RUN = argv.includes('--dry-run');
const FORCE = argv.includes('--force');
const SCREENSHOTS = argValue(argv, '--screenshots');
const LOCALES = argValue(argv, '--locales')?.split(',').map((l) => l.trim());

const IOS_FIELDS = ['name', 'subtitle', 'privacyPolicyUrl', 'description', 'keywords', 'promotionalText', 'supportUrl', 'marketingUrl'];
const LIMITS = {
  ios: { name: 30, subtitle: 30, description: 4000, keywords: 100, promotionalText: 170 },
  android: { title: 30, shortDescription: 80, fullDescription: 4000 },
};
// Versions (and their app info) in these states can still be edited.
const EDITABLE = new Set(['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY']);
const IOS_DISPLAY = 'APP_IPHONE_65';
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] != null && obj[k] !== '').map((k) => [k, obj[k]]));
const state = (v) => v.attributes.appVersionState ?? v.attributes.appStoreState ?? v.attributes.state;

// ---------------------------------------------------------------- pull

async function pull() {
  const asc = ascClient();
  const { data: infos } = await asc.api('GET', `/apps/${asc.appId}/appInfos`);
  const live = infos.find((i) => !EDITABLE.has(state(i))) ?? infos[0];
  const { data: infoLocs } = await asc.api('GET', `/appInfos/${live.id}/appInfoLocalizations`);
  const { data: versions } = await asc.api('GET', `/apps/${asc.appId}/appStoreVersions?filter[platform]=IOS&limit=10`);
  const liveVersion = versions.find((v) => state(v) === 'READY_FOR_DISTRIBUTION') ?? versions[0];
  const { data: versionLocs } = await asc.api('GET', `/appStoreVersions/${liveVersion.id}/appStoreVersionLocalizations?include=appScreenshotSets`);

  const listings = {};
  for (const l of infoLocs) (listings[l.attributes.locale] ??= { ios: {}, android: {} }).ios = { ...l.attributes };
  for (const l of versionLocs) {
    const entry = (listings[l.attributes.locale] ??= { ios: {}, android: {} });
    entry.ios = pick({ ...entry.ios, ...l.attributes }, IOS_FIELDS);
    const { data: sets } = await asc.api('GET', `/appStoreVersionLocalizations/${l.id}/appScreenshotSets?include=appScreenshots`);
    console.log(`  App Store ${l.attributes.locale}: ${sets.map((s) => `${s.attributes.screenshotDisplayType} ×${s.relationships?.appScreenshots?.data?.length ?? '?'}`).join(', ') || 'no screenshots'}`);
  }

  const play = await playClient();
  const edit = await play.api('POST', '/edits');
  try {
    const { listings: playListings = [] } = await play.api('GET', `/edits/${edit.id}/listings`);
    const byPlay = Object.fromEntries(Object.entries(STORE_LOCALES).map(([a, p]) => [p, a]));
    for (const l of playListings) {
      const locale = byPlay[l.language] ?? l.language;
      (listings[locale] ??= { ios: {}, android: {} }).android = pick(l, ['title', 'shortDescription', 'fullDescription']);
      const { images = [] } = await play.api('GET', `/edits/${edit.id}/listings/${l.language}/phoneScreenshots`);
      console.log(`  Google Play ${l.language}: ${images.length} phone screenshots`);
    }
  } finally {
    await play.api('DELETE', `/edits/${edit.id}`).catch(() => {});
  }

  mkdirSync(DIR, { recursive: true });
  for (const [locale, listing] of Object.entries(listings)) {
    const file = join(DIR, `${locale}.json`);
    if (existsSync(file) && !FORCE) {
      console.log(`  kept ${file} (exists; --force overwrites)`);
      continue;
    }
    listing.ios = pick(listing.ios, IOS_FIELDS);
    writeFileSync(file, `${JSON.stringify(listing, null, 2)}\n`);
    console.log(`✔ ${file}`);
  }
}

// ---------------------------------------------------------------- push

function readListing(locale) {
  const file = join(DIR, `${locale}.json`);
  if (!existsSync(file)) fail(`${file} not found`);
  const listing = JSON.parse(readFileSync(file, 'utf8'));
  for (const store of ['ios', 'android']) {
    for (const [field, max] of Object.entries(LIMITS[store])) {
      const value = listing[store]?.[field];
      if (value && [...value].length > max) fail(`${file}: ${store}.${field} is ${[...value].length} characters (max ${max})`);
    }
  }
  if (!listing.ios?.name || !listing.ios?.description || !listing.android?.title || !listing.android?.fullDescription) {
    fail(`${file}: ios.name, ios.description, android.title and android.fullDescription are required`);
  }
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify(listing.ios))) fail(`${file}: App Store text can't contain emoji`);
  return listing;
}

function screenshotFiles(locale) {
  if (!SCREENSHOTS) return [];
  const dir = resolve(SCREENSHOTS.replace(/^~/, process.env.HOME), locale);
  if (!existsSync(dir)) fail(`No screenshots folder ${dir}`);
  const files = readdirSync(dir).filter((f) => f.endsWith('.png')).sort().map((f) => join(dir, f));
  if (!files.length) fail(`No .png files in ${dir}`);
  return files;
}

/** a copy of the screenshot padded left and right to 2:1, in the screenshots' background colour */
function playScreenshot(file, workDir) {
  const out = join(workDir, `${Math.random().toString(36).slice(2)}.png`);
  const size = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  const width = Number(size.match(/pixelWidth: (\d+)/)[1]);
  const height = Number(size.match(/pixelHeight: (\d+)/)[1]);
  if (height <= width * 2) return file;
  execFileSync('sips', ['--padToHeightWidth', String(height), String(Math.ceil(height / 2)), '--padColor', PAD_COLOR, file, '--out', out], { stdio: 'ignore' });
  return out;
}
const PAD_COLOR = '111111'; // the background of scripts/screenshots/compose.mjs

async function ensureVersion(asc) {
  const version = appVersion();
  const { data } = await asc.api('GET', `/apps/${asc.appId}/appStoreVersions?filter[platform]=IOS&limit=20`);
  const exact = data.find((v) => v.attributes.versionString === version);
  if (exact) {
    if (!EDITABLE.has(state(exact))) fail(`App Store version ${version} is "${state(exact)}" and can't be edited. Bump "version" in app.json.`);
    return exact.id;
  }
  const draft = data.find((v) => EDITABLE.has(state(v)));
  if (DRY_RUN) return draft?.id ?? null;
  if (draft) {
    await asc.api('PATCH', `/appStoreVersions/${draft.id}`, { data: { type: 'appStoreVersions', id: draft.id, attributes: { versionString: version } } });
    console.log(`✔ App Store: renamed draft ${draft.attributes.versionString} → ${version}`);
    return draft.id;
  }
  const created = await asc.api('POST', '/appStoreVersions', {
    data: { type: 'appStoreVersions', attributes: { platform: 'IOS', versionString: version }, relationships: { app: { data: { type: 'apps', id: asc.appId } } } },
  });
  console.log(`✔ App Store: created version ${version}`);
  return created.data.id;
}

/** create the localization if missing, otherwise update it; returns its id */
async function upsert(asc, type, parentType, parentId, existing, locale, attributes) {
  const found = existing.find((l) => l.attributes.locale === locale);
  if (DRY_RUN) return found?.id;
  if (found) {
    await asc.api('PATCH', `/${type}/${found.id}`, { data: { type, id: found.id, attributes } });
    return found.id;
  }
  const created = await asc.api('POST', `/${type}`, {
    data: { type, attributes: { locale, ...attributes }, relationships: { [parentType]: { data: { type: `${parentType}s`, id: parentId } } } },
  });
  return created.data.id;
}

async function uploadAscScreenshots(asc, versionLocId, files) {
  const { data: sets } = await asc.api('GET', `/appStoreVersionLocalizations/${versionLocId}/appScreenshotSets`);
  let set = sets.find((s) => s.attributes.screenshotDisplayType === IOS_DISPLAY);
  if (set) {
    const { data: old } = await asc.api('GET', `/appScreenshotSets/${set.id}/appScreenshots`);
    for (const shot of old) await asc.api('DELETE', `/appScreenshots/${shot.id}`);
  } else {
    set = (await asc.api('POST', '/appScreenshotSets', {
      data: {
        type: 'appScreenshotSets',
        attributes: { screenshotDisplayType: IOS_DISPLAY },
        relationships: { appStoreVersionLocalization: { data: { type: 'appStoreVersionLocalizations', id: versionLocId } } },
      },
    })).data;
  }
  for (const file of files) {
    const bytes = readFileSync(file);
    const { data: shot } = await asc.api('POST', '/appScreenshots', {
      data: {
        type: 'appScreenshots',
        attributes: { fileName: file.split('/').pop(), fileSize: bytes.length },
        relationships: { appScreenshotSet: { data: { type: 'appScreenshotSets', id: set.id } } },
      },
    });
    for (const op of shot.attributes.uploadOperations) {
      const res = await fetch(op.url, {
        method: op.method,
        headers: Object.fromEntries(op.requestHeaders.map((h) => [h.name, h.value])),
        body: bytes.subarray(op.offset, op.offset + op.length),
      });
      if (!res.ok) throw new Error(`screenshot upload failed (${res.status}) for ${file}`);
    }
    await asc.api('PATCH', `/appScreenshots/${shot.id}`, {
      data: { type: 'appScreenshots', id: shot.id, attributes: { uploaded: true, sourceFileChecksum: createHash('md5').update(bytes).digest('hex') } },
    });
  }
}

async function push() {
  if (!LOCALES?.length) fail('Pass --locales, e.g. --locales de-DE,it');
  for (const l of LOCALES) if (!STORE_LOCALES[l]) fail(`Unknown store locale ${l} (see STORE_LOCALES in lib.mjs)`);
  const listings = Object.fromEntries(LOCALES.map((l) => [l, readListing(l)]));
  const shots = Object.fromEntries(LOCALES.map((l) => [l, screenshotFiles(l)]));
  console.log(`Store listings — ${LOCALES.join(', ')}${DRY_RUN ? ' (dry run)' : ''}`);
  console.log(`  screenshots: ${SCREENSHOTS ? LOCALES.map((l) => `${l} ×${shots[l].length}`).join(', ') : 'untouched'}\n`);

  // ---- App Store
  const asc = ascClient();
  const versionId = await ensureVersion(asc);
  const { data: infos } = await asc.api('GET', `/apps/${asc.appId}/appInfos`);
  const info = infos.find((i) => EDITABLE.has(state(i)));
  if (!info && !DRY_RUN) fail('No editable App Store app info (it appears once a version is being prepared).');
  const infoLocs = info ? (await asc.api('GET', `/appInfos/${info.id}/appInfoLocalizations`)).data : [];
  const versionLocsOf = async () => (versionId ? (await asc.api('GET', `/appStoreVersions/${versionId}/appStoreVersionLocalizations`)).data : []);
  for (const locale of LOCALES) {
    const ios = listings[locale].ios;
    await upsert(asc, 'appInfoLocalizations', 'appInfo', info?.id, infoLocs, locale, pick(ios, ['name', 'subtitle', 'privacyPolicyUrl']));
    // adding an app info language makes Apple add it to the version too, so read the list now
    const versionLocs = await versionLocsOf();
    const locId = await upsert(asc, 'appStoreVersionLocalizations', 'appStoreVersion', versionId, versionLocs, locale,
      pick(ios, ['description', 'keywords', 'promotionalText', 'supportUrl', 'marketingUrl']));
    if (shots[locale].length && !DRY_RUN) await uploadAscScreenshots(asc, locId, shots[locale]);
    console.log(`✔ App Store ${locale}${DRY_RUN ? ' (dry run)' : ''}: ${infoLocs.some((l) => l.attributes.locale === locale) ? 'updated' : 'added'}${shots[locale].length ? `, ${shots[locale].length} screenshots` : ''}`);
  }

  // ---- Google Play
  const play = await playClient();
  const edit = await play.api('POST', '/edits');
  const workDir = mkdtempSync(join(tmpdir(), 'play-shots-'));
  try {
    for (const locale of LOCALES) {
      const language = playLocale(locale);
      const android = listings[locale].android;
      if (!DRY_RUN) {
        await play.api('PUT', `/edits/${edit.id}/listings/${language}`, { body: { language, ...pick(android, ['title', 'shortDescription', 'fullDescription']) } });
        if (shots[locale].length) {
          await play.api('DELETE', `/edits/${edit.id}/listings/${language}/phoneScreenshots`);
          for (const file of shots[locale]) {
            await play.api('POST', `/edits/${edit.id}/listings/${language}/phoneScreenshots`, { raw: readFileSync(playScreenshot(file, workDir)), contentType: 'image/png' });
          }
        }
      }
      console.log(`✔ Google Play ${language}${DRY_RUN ? ' (dry run)' : ''}${shots[locale].length ? `, ${shots[locale].length} screenshots` : ''}`);
    }
    if (DRY_RUN) {
      await play.api('DELETE', `/edits/${edit.id}`).catch(() => {});
      console.log('\nDry run — nothing was changed.');
      return;
    }
    await play.api('POST', `/edits/${edit.id}:commit`);
    console.log('\n✔ Google Play listing changes committed (Google reviews them).');
  } catch (err) {
    await play.api('DELETE', `/edits/${edit.id}`).catch(() => {});
    throw err;
  }
}

const commands = { pull, push };
if (!commands[COMMAND]) fail('Usage: store-listings.mjs pull | push --locales a,b [--screenshots dir] [--dry-run]');
commands[COMMAND]().catch((err) => fail(err instanceof Error ? err.message : String(err)));
