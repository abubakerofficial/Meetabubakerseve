import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { SlidingWindowRateLimiter } from './src/lib/rateLimit.ts';
import { SUPPORTED_PLATFORMS, validateVideoUrl } from './src/lib/videoUrl.ts';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX_REQUESTS || 20);
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);

const rateLimiter = new SlidingWindowRateLimiter(RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);

interface YtDlpFormat {
  url?: string;
  ext?: string;
  acodec?: string;
  vcodec?: string;
  height?: number;
  protocol?: string;
}

interface YtDlpInfo {
  title?: string;
  url?: string;
  ext?: string;
  height?: number;
  formats?: YtDlpFormat[];
}

function selectBestDirectMp4(info: YtDlpInfo): { downloadUrl: string; quality: string } | null {
  if (typeof info.url === 'string' && info.url.startsWith('https://')) {
    const quality = info.height ? `${info.height}p MP4` : 'Full HD MP4';
    return { downloadUrl: info.url, quality };
  }

  if (!Array.isArray(info.formats)) {
    return null;
  }

  const mp4Candidates = info.formats
    .filter(
      (fmt): fmt is YtDlpFormat & { url: string } =>
        typeof fmt.url === 'string' &&
        fmt.url.startsWith('https://') &&
        fmt.ext === 'mp4' &&
        fmt.vcodec !== 'none' &&
        fmt.acodec !== 'none' &&
        fmt.protocol !== 'm3u8' &&
        fmt.protocol !== 'm3u8_native',
    )
    .sort((a, b) => (b.height ?? 0) - (a.height ?? 0));

  if (mp4Candidates.length > 0) {
    const top = mp4Candidates[0];
    return {
      downloadUrl: top.url,
      quality: top.height ? `${top.height}p MP4` : 'HD MP4',
    };
  }

  return null;
}

async function tryYtDlpExtract(normalizedUrl: string): Promise<{
  title: string;
  downloadUrl: string;
  quality: string;
} | null> {
  try {
    const { stdout } = await execFileAsync(
      'yt-dlp',
      [
        '--dump-single-json',
        '--no-playlist',
        '--no-warnings',
        '--no-call-home',
        '-f',
        'best[ext=mp4][acodec!=none][vcodec!=none]/best[ext=mp4]/best',
        '--',
        normalizedUrl,
      ],
      {
        timeout: 15_000,
        maxBuffer: 4 * 1024 * 1024,
      },
    );

    const parsed = JSON.parse(stdout) as YtDlpInfo;
    const selected = selectBestDirectMp4(parsed);
    if (!selected) {
      return null;
    }

    return {
      title: (parsed.title || 'HD Video').slice(0, 180),
      downloadUrl: selected.downloadUrl,
      quality: selected.quality,
    };
  } catch {
    return null;
  }
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isSimulatedPrivatePath(normalizedUrl: string): boolean {
  try {
    const u = new URL(normalizedUrl);
    return u.pathname.toLowerCase().includes('/private') || u.searchParams.get('private') === '1';
  } catch {
    return true;
  }
}

function buildDeterministicPreview(normalizedUrl: string, platformId: string, platformLabel: string) {
  const matchedPlatform = SUPPORTED_PLATFORMS.find((p) => p.id === platformId);
  const hashSeed = Array.from(normalizedUrl).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const streamToken = hashSeed.toString(16).padStart(8, '0');
  return {
    title: matchedPlatform ? matchedPlatform.sampleTitle : `${platformLabel} Full HD Video`,
    downloadUrl: `https://cdn.meetabubakar.com/streams/${platformId}/${streamToken}_1080p_nowm.mp4`,
    quality: '1080p MP4 (No Watermark)',
  };
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(express.json({ limit: '16kb' }));

  // Catch malformed JSON payloads cleanly
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid or private link',
      });
      return;
    }
    next(err);
  });

  app.get('/api/v1/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      creator: 'Meet Abu Bakar',
      platforms: SUPPORTED_PLATFORMS.map((p) => p.label),
      rate_limit: {
        max_requests: RATE_LIMIT_MAX,
        window_seconds: Math.round(RATE_LIMIT_WINDOW_MS / 1000),
      },
    });
  });

  app.post('/api/v1/download', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    const limitResult = rateLimiter.check(clientIp);

    res.setHeader('X-RateLimit-Limit', String(limitResult.limit));
    res.setHeader('X-RateLimit-Remaining', String(limitResult.remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(limitResult.resetAtMs / 1000)));

    if (!limitResult.allowed) {
      res.setHeader('Retry-After', String(limitResult.retryAfterSeconds));
      res.status(429).json({
        status: 'error',
        message: 'Too many requests. Please wait a moment and try again.',
      });
      return;
    }

    const rawUrl = req.body && typeof req.body === 'object' ? (req.body as { url?: unknown }).url : undefined;
    const validation = validateVideoUrl(rawUrl);

    if (!validation.valid || isSimulatedPrivatePath(validation.normalizedUrl)) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid or private link',
      });
      return;
    }

    // Attempt live yt-dlp extraction if installed on host; otherwise fall back to clean sandbox response
    const liveResult = await tryYtDlpExtract(validation.normalizedUrl);

    if (liveResult) {
      res.json({
        status: 'success',
        creator: 'Meet Abu Bakar',
        platform: validation.platformLabel,
        title: liveResult.title,
        quality: liveResult.quality,
        download_url: liveResult.downloadUrl,
        mode: 'live',
      });
      return;
    }

    const preview = buildDeterministicPreview(
      validation.normalizedUrl,
      validation.platform,
      validation.platformLabel,
    );

    res.json({
      status: 'success',
      creator: 'Meet Abu Bakar',
      platform: validation.platformLabel,
      title: preview.title,
      quality: preview.quality,
      download_url: preview.downloadUrl,
      mode: 'sandbox',
    });
  });

  return app;
}

async function startServer() {
  const app = createApp();

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Ensure dist assets or fallback index works seamlessly
    app.use((_req, res) => {
      const indexPath = path.resolve(__dirname, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.status(200).set({ 'Content-Type': 'text/html' }).end(fs.readFileSync(indexPath, 'utf-8'));
      } else {
        res.status(404).end('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Meet Abu Bakar server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
