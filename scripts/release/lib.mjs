/** Shared helpers for the release scripts (scripts/release/*.mjs). */
import { readFileSync } from 'node:fs';
import { sign } from 'node:crypto';
import { basename } from 'node:path';
import { createInterface } from 'node:readline/promises';

export function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

/** Marketing version from app.json — the single source of truth. */
export function appVersion() {
  return JSON.parse(readFileSync('app.json', 'utf8')).expo.version;
}

/** Value following a flag, e.g. `--build 3` → "3". */
export function argValue(argv, flag) {
  const i = argv.indexOf(flag);
  if (i === -1) return undefined;
  const value = argv[i + 1];
  if (!value || value.startsWith('--')) fail(`${flag} needs a value`);
  return value;
}

export async function confirm(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question(`${question} [y/N] `);
  rl.close();
  if (answer.trim().toLowerCase() !== 'y') fail('Cancelled.');
}

/**
 * Store "What's New" texts from docs/WHATS_NEW.md:
 * `## <version>` → `### <locale>` blocks; other `###` blocks (the Play paste block) are skipped.
 * Validated for both stores: Google Play 500 chars, App Store 4000 chars and no emoji.
 */
export function readReleaseNotes(version) {
  const lines = readFileSync('docs/WHATS_NEW.md', 'utf8').split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${version}`);
  if (start === -1) fail(`docs/WHATS_NEW.md has no "## ${version}" section.`);
  const notes = {};
  let locale = null;
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break;
    const heading = line.match(/^### ([a-z]{2}(?:-[A-Z]{2})?)\s*$/);
    if (heading) {
      locale = heading[1];
      notes[locale] = [];
    } else if (line.startsWith('### ')) {
      locale = null;
    } else if (locale) {
      notes[locale].push(line);
    }
  }
  const result = Object.fromEntries(
    Object.entries(notes).map(([loc, body]) => [loc, body.join('\n').trim()]),
  );
  if (Object.keys(result).length === 0) fail(`No locales found under "## ${version}" in docs/WHATS_NEW.md.`);
  for (const [loc, text] of Object.entries(result)) {
    if (!text) fail(`Empty release notes for ${loc}.`);
    if ([...text].length > 500) fail(`Release notes for ${loc} exceed Google Play's 500 characters.`);
    // App Store rejects emoji in "What's New" (409 INVALID_CHARACTERS).
    const emoji = text.match(/\p{Extended_Pictographic}/gu);
    if (emoji) fail(`Release notes for ${loc} contain emoji, which App Store rejects: ${[...new Set(emoji)].join(' ')}`);
  }
  return result;
}

/**
 * fetch with retries for temporary store-API failures (429, 5xx, network errors).
 * Waits 3s, 10s, 30s between attempts; other errors are returned to the caller as-is.
 */
export async function fetchWithRetry(url, init) {
  const waits = [3, 10, 30];
  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(url, init);
    } catch (err) {
      if (attempt >= waits.length) throw err;
      console.log(`  network error (${err.cause?.code ?? err.message}), retrying in ${waits[attempt]}s…`);
      await new Promise((r) => setTimeout(r, waits[attempt] * 1000));
      continue;
    }
    if ((res.status === 429 || res.status >= 500) && attempt < waits.length) {
      console.log(`  ${new URL(url).hostname} answered ${res.status}, retrying in ${waits[attempt]}s…`);
      await new Promise((r) => setTimeout(r, waits[attempt] * 1000));
      continue;
    }
    return res;
  }
}

/**
 * Store languages, keyed by the App Store code (also the key in docs/WHATS_NEW.md, in
 * store/listings/<code>.json and the screenshot folder name) → the Google Play code.
 */
export const STORE_LOCALES = {
  'en-US': 'en-US',
  'es-ES': 'es-ES',
  'fr-FR': 'fr-FR',
  'de-DE': 'de-DE',
  it: 'it-IT',
  'pt-PT': 'pt-PT',
  'pt-BR': 'pt-BR',
  'nl-NL': 'nl-NL',
  pl: 'pl-PL',
  cs: 'cs-CZ',
  ro: 'ro',
  sv: 'sv-SE',
  da: 'da-DK',
  no: 'no-NO',
  tr: 'tr-TR',
  id: 'id',
  uk: 'uk',
};

/** Google Play code for an App Store / WHATS_NEW.md locale (unknown ones pass through). */
export const playLocale = (locale) => STORE_LOCALES[locale] ?? locale;

// ---------------------------------------------------------------- store API clients

/** App Store Connect API client from ASC_ISSUER_ID + the AuthKey_*.p8 (see submit-ios-review.mjs). */
export function ascClient() {
  const keyPath = process.env.PITCHGYM_ASC_KEY_PATH ?? './AuthKey_AFM47GC9H2.p8';
  const keyId = process.env.PITCHGYM_ASC_KEY_ID ?? basename(keyPath).match(/^AuthKey_(\w+)\.p8$/)?.[1];
  const issuerId = process.env.ASC_ISSUER_ID;
  if (!issuerId) fail('Set ASC_ISSUER_ID in .env (App Store Connect → Users and Access → Integrations).');
  if (!keyId) fail('Set PITCHGYM_ASC_KEY_ID in .env (could not read it from the key file name).');
  let privateKey;
  try {
    privateKey = readFileSync(keyPath, 'utf8');
  } catch {
    fail(`App Store Connect API key not found at ${keyPath}`);
  }
  const appId = JSON.parse(readFileSync('eas.json', 'utf8')).submit?.production?.ios?.ascAppId;
  if (!appId) fail('eas.json is missing submit.production.ios.ascAppId');

  const token = () => {
    const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${b64({ alg: 'ES256', kid: keyId, typ: 'JWT' })}.${b64({ iss: issuerId, iat: now, exp: now + 15 * 60, aud: 'appstoreconnect-v1' })}`;
    return `${unsigned}.${sign('sha256', Buffer.from(unsigned), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
  };
  async function api(method, path, body) {
    const res = await fetchWithRetry(`https://api.appstoreconnect.apple.com/v1${path}`, {
      method,
      headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 204) return null;
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const details = (json.errors ?? []).map((e) => `  ${e.status} ${e.code}: ${e.title}${e.detail ? ` — ${e.detail}` : ''}`).join('\n');
      throw new Error(`${method} ${path} failed (${res.status})\n${details}`);
    }
    return json;
  }
  return { appId, api };
}

/** Google Play Developer API client from ./play-store-service-account.json. */
export async function playClient() {
  const pkg = JSON.parse(readFileSync('app.json', 'utf8')).expo.android.package;
  const keyPath = process.env.PITCHGYM_PLAY_KEY_PATH ?? './play-store-service-account.json';
  let account;
  try {
    account = JSON.parse(readFileSync(keyPath, 'utf8'));
  } catch {
    fail(`Play service account key not found at ${keyPath}`);
  }
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: account.client_email,
    scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const assertion = `${unsigned}.${sign('sha256', Buffer.from(unsigned), account.private_key).toString('base64url')}`;
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  const { access_token: bearer, error, error_description } = await tokenRes.json();
  if (!bearer) fail(`Google sign-in failed: ${error_description ?? error ?? tokenRes.status}`);

  const base = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${pkg}`;
  const uploadBase = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${pkg}`;
  /** `path` is relative to the app; `raw` sends bytes (an image) to the upload endpoint */
  async function api(method, path, { body, raw, contentType } = {}) {
    const url = `${raw ? uploadBase : base}${path}${raw ? `${path.includes('?') ? '&' : '?'}uploadType=media` : ''}`;
    const res = await fetchWithRetry(url, {
      method,
      headers: {
        Authorization: `Bearer ${bearer}`,
        ...(raw ? { 'Content-Type': contentType } : body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
    if (res.status === 204) return null;
    const text = await res.text();
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error(`${method} ${path} failed (${res.status})\n  ${json?.error?.message ?? text}`);
    return json;
  }
  return { api };
}
