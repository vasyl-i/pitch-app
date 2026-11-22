import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REVIEW_MIN_GAP_DAYS, REVIEW_MIN_SESSIONS, REVIEW_MIN_STREAK, shouldAskForReview, type ReviewPolicyInput } from '../reviewPolicy';

const DAY_MS = 86_400_000;
const NOW = 1_800_000_000_000;

const ready: ReviewPolicyInput = {
  streak: REVIEW_MIN_STREAK,
  totalSessions: REVIEW_MIN_SESSIONS,
  appVersion: '1.4.0',
  lastAskedVersion: null,
  lastAskedAt: null,
  now: NOW,
};

test('asks once the streak and session count are both reached', () => {
  assert.equal(shouldAskForReview(ready), true);
  assert.equal(shouldAskForReview({ ...ready, streak: REVIEW_MIN_STREAK - 1 }), false);
  assert.equal(shouldAskForReview({ ...ready, totalSessions: REVIEW_MIN_SESSIONS - 1 }), false);
});

test('never asks twice for the same app version', () => {
  assert.equal(shouldAskForReview({ ...ready, lastAskedVersion: '1.4.0', lastAskedAt: NOW - 365 * DAY_MS }), false);
});

test('a new version asks again only after the quiet period', () => {
  const previous = { ...ready, lastAskedVersion: '1.3.9' };
  assert.equal(shouldAskForReview({ ...previous, lastAskedAt: NOW - (REVIEW_MIN_GAP_DAYS - 1) * DAY_MS }), false);
  assert.equal(shouldAskForReview({ ...previous, lastAskedAt: NOW - REVIEW_MIN_GAP_DAYS * DAY_MS }), true);
});

test('stays quiet when the app version is unknown', () => {
  assert.equal(shouldAskForReview({ ...ready, appVersion: null }), false);
});
