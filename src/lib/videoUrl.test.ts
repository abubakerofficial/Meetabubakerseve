import test from 'node:test';
import assert from 'node:assert/strict';
import { validateVideoUrl, validateIcloudShortcutUrl } from './videoUrl';

test('detects all five supported video platforms and normalizes to https', () => {
  const cases = [
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'youtube'],
    ['http://youtu.be/dQw4w9WgXcQ', 'youtube'],
    ['https://www.instagram.com/reel/C8abubakarHD1/', 'instagram'],
    ['https://vm.tiktok.com/ZM6Abubakar/', 'tiktok'],
    ['https://fb.watch/abubakar123/', 'facebook'],
    ['https://x.com/meetabubakar/status/1842901234567890123', 'x'],
    ['https://twitter.com/meetabubakar/status/1842901234567890123', 'x'],
  ] as const;

  for (const [input, expectedPlatform] of cases) {
    const result = validateVideoUrl(input);
    assert.equal(result.valid, true, `Expected ${input} to be valid`);
    if (result.valid) {
      assert.equal(result.platform, expectedPlatform);
      assert.ok(result.normalizedUrl.startsWith('https://'));
    }
  }
});

test('blocks SSRF targets, private IPs, metadata endpoints, and unsafe schemes', () => {
  const blocked = [
    'http://127.0.0.1/watch?v=1',
    'http://localhost:3000/api/v1/download',
    'http://169.254.169.254/latest/meta-data/',
    'http://10.0.0.1/video',
    'http://192.168.1.5/reel',
    'http://[::1]/video',
    'javascript:alert(1)',
    'file:///etc/passwd',
    'https://user:pass@youtube.com/watch?v=123',
    'https://youtube.com:8443/watch?v=123',
    '--exec=whoami',
    'https://evil-youtube.com/watch?v=123',
    'https://youtube.com/',
    '',
  ];

  for (const input of blocked) {
    const result = validateVideoUrl(input);
    assert.equal(result.valid, false, `Expected ${input} to be rejected`);
  }
});

test('validates Apple iCloud Shortcut URLs strictly', () => {
  const good = validateIcloudShortcutUrl('https://www.icloud.com/shortcuts/7a8b9c0d1e2f3a4b5c6d/');
  assert.equal(good.valid, true);
  if (good.valid) {
    assert.equal(good.url, 'https://www.icloud.com/shortcuts/7a8b9c0d1e2f3a4b5c6d');
  }

  const badInputs = [
    'javascript:alert(1)',
    'http://www.icloud.com/shortcuts/abc12345',
    'https://evil.com/shortcuts/abc12345',
    'https://www.icloud.com/photos/abc12345',
    'https://www.icloud.com/shortcuts/a',
  ];

  for (const bad of badInputs) {
    const res = validateIcloudShortcutUrl(bad);
    assert.equal(res.valid, false, `Expected ${bad} to be rejected`);
  }
});
