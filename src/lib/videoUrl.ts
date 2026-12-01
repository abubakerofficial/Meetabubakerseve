export type SupportedPlatform = 'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'x';

export interface PlatformMeta {
  id: SupportedPlatform;
  label: string;
  hosts: readonly string[];
  sampleUrl: string;
  sampleTitle: string;
}

export const SUPPORTED_PLATFORMS: readonly PlatformMeta[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    hosts: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com'],
    sampleUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    sampleTitle: 'YouTube Full HD 1080p Stream',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    hosts: ['instagram.com', 'www.instagram.com', 'm.instagram.com'],
    sampleUrl: 'https://www.instagram.com/reel/C8abubakarHD1/',
    sampleTitle: 'Instagram Reel HD Video',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    hosts: ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
    sampleUrl: 'https://www.tiktok.com/@meetabubakar/video/7390123456789012345',
    sampleTitle: 'TikTok No-Watermark HD Video',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    hosts: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.watch', 'www.fb.watch'],
    sampleUrl: 'https://www.facebook.com/watch/?v=10153231379946729',
    sampleTitle: 'Facebook Watch HD Video',
  },
  {
    id: 'x',
    label: 'X (Twitter)',
    hosts: ['x.com', 'www.x.com', 'mobile.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com'],
    sampleUrl: 'https://x.com/meetabubakar/status/1842901234567890123',
    sampleTitle: 'X High-Bitrate MP4 Clip',
  },
] as const;

export const DEFAULT_ICLOUD_SHORTCUT_URL =
  'https://www.icloud.com/shortcuts/meet-abu-bakar-saver';

export type VideoUrlValidationResult =
  | {
      valid: true;
      normalizedUrl: string;
      platform: SupportedPlatform;
      platformLabel: string;
      hostname: string;
    }
  | {
      valid: false;
      error: string;
    };

const IPV4_LITERAL_REGEX = /^\d{1,3}(\.\d{1,3}){3}$/;

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!lower) return true;
  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === '::1' ||
    lower.includes(':')
  ) {
    return true;
  }
  if (IPV4_LITERAL_REGEX.test(lower)) {
    return true;
  }
  return false;
}

/**
 * Validates and normalizes an untrusted user-supplied video URL.
 * Enforces HTTPS/HTTP schemes, rejects credentials/non-standard ports/private IPs,
 * and allows only explicitly supported public video platform hostnames.
 */
export function validateVideoUrl(rawInput: unknown): VideoUrlValidationResult {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'Invalid or private link' };
  }

  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { valid: false, error: 'Invalid or private link' };
  }

  // Block leading dashes or whitespace tricks before URL parsing
  if (trimmed.startsWith('-') || /\s/.test(trimmed)) {
    return { valid: false, error: 'Invalid or private link' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Invalid or private link' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'Invalid or private link' };
  }

  // Reject embedded credentials and non-standard ports to prevent SSRF / parser confusion
  if (parsed.username || parsed.password) {
    return { valid: false, error: 'Invalid or private link' };
  }
  if (parsed.port && parsed.port !== '443' && parsed.port !== '80') {
    return { valid: false, error: 'Invalid or private link' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (isBlockedHost(hostname)) {
    return { valid: false, error: 'Invalid or private link' };
  }

  const matched = SUPPORTED_PLATFORMS.find((platform) =>
    platform.hosts.includes(hostname),
  );

  if (!matched) {
    return { valid: false, error: 'Invalid or private link' };
  }

  // Require a meaningful path or video query parameter (not bare homepage)
  const hasPath = parsed.pathname.length > 1;
  const hasQuery = parsed.search.length > 1;
  if (!hasPath && !hasQuery) {
    return { valid: false, error: 'Invalid or private link' };
  }

  // Always normalize to https for outbound requests
  parsed.protocol = 'https:';
  parsed.hash = '';

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    platform: matched.id,
    platformLabel: matched.label,
    hostname,
  };
}

export type ShortcutUrlValidationResult =
  | { valid: true; url: string }
  | { valid: false; error: string };

/**
 * Validates that a custom shortcut link is a genuine HTTPS Apple iCloud Shortcuts URL.
 * Prevents javascript:, data:, or arbitrary third-party phishing URLs in the install CTA.
 */
export function validateIcloudShortcutUrl(rawInput: unknown): ShortcutUrlValidationResult {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'Enter a valid Apple iCloud Shortcuts URL.' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 512) {
    return { valid: false, error: 'Enter a valid Apple iCloud Shortcuts URL.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Enter a valid URL starting with https://www.icloud.com/shortcuts/.' };
  }

  if (parsed.protocol !== 'https:') {
    return { valid: false, error: 'Shortcut URL must use https://.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'www.icloud.com' && host !== 'icloud.com') {
    return { valid: false, error: 'Shortcut URL must point to icloud.com/shortcuts/.' };
  }

  if (!/^\/shortcuts\/[A-Za-z0-9_-]{4,128}\/?$/.test(parsed.pathname)) {
    return {
      valid: false,
      error: 'Include a valid shortcut ID path (e.g. https://www.icloud.com/shortcuts/abc123def456).',
    };
  }

  return {
    valid: true,
    url: `https://www.icloud.com${parsed.pathname.replace(/\/$/, '')}`,
  };
}
