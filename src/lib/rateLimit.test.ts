import test from 'node:test';
import assert from 'node:assert/strict';
import { SlidingWindowRateLimiter } from './rateLimit';

test('allows requests up to quota and blocks excess requests until window expires', () => {
  const limiter = new SlidingWindowRateLimiter(3, 10_000);
  const ip = '203.0.113.42';

  const r1 = limiter.check(ip, 1000);
  const r2 = limiter.check(ip, 2000);
  const r3 = limiter.check(ip, 3000);
  const r4 = limiter.check(ip, 4000);

  assert.equal(r1.allowed, true);
  assert.equal(r1.remaining, 2);
  assert.equal(r2.allowed, true);
  assert.equal(r2.remaining, 1);
  assert.equal(r3.allowed, true);
  assert.equal(r3.remaining, 0);

  assert.equal(r4.allowed, false);
  assert.equal(r4.remaining, 0);
  assert.equal(r4.retryAfterSeconds, 7);

  // After oldest timestamp (1000) falls out of 10s window at t=11001
  const r5 = limiter.check(ip, 11_001);
  assert.equal(r5.allowed, true);
  assert.equal(r5.remaining, 0);
});

test('prunes expired client entries cleanly', () => {
  const limiter = new SlidingWindowRateLimiter(5, 5000);
  limiter.check('ip-a', 1000);
  limiter.check('ip-b', 2000);
  assert.equal(limiter.activeKeyCount, 2);

  const removed = limiter.prune(8000);
  assert.equal(removed, 2);
  assert.equal(limiter.activeKeyCount, 0);
});
