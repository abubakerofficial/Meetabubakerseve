export interface ShortcutActionBlock {
  step: number;
  actionName: string;
  category: string;
  summary: string;
  parameters: { label: string; value: string; copyable?: boolean }[];
}

export function getShortcutBlueprintBlocks(apiEndpoint: string): ShortcutActionBlock[] {
  return [
    {
      step: 1,
      actionName: 'Receive URLs Input from Share Sheet',
      category: 'Trigger',
      summary: 'Accepts video links shared from YouTube, Instagram, TikTok, Facebook, or X. Falls back to Clipboard if launched directly from the Home Screen.',
      parameters: [
        { label: 'Accept Types', value: 'URLs, Safari web pages' },
        { label: 'Input Source', value: 'Share Sheet' },
        { label: 'If No Input', value: 'Get Clipboard' },
      ],
    },
    {
      step: 2,
      actionName: 'Get Contents of URL',
      category: 'Network POST',
      summary: 'Sends the shared video URL to the Meet Abu Bakar public extraction API as a JSON POST request.',
      parameters: [
        { label: 'URL', value: apiEndpoint, copyable: true },
        { label: 'Method', value: 'POST' },
        { label: 'Request Body', value: 'JSON' },
        { label: 'Field Key → Value', value: 'url → Shortcut Input', copyable: true },
      ],
    },
    {
      step: 3,
      actionName: 'Get Dictionary Value',
      category: 'Parse JSON',
      summary: 'Extracts the direct watermark-free CDN MP4 link from the JSON response returned by the server.',
      parameters: [
        { label: 'Get', value: 'Value' },
        { label: 'Key', value: 'download_url', copyable: true },
        { label: 'In', value: 'Contents of URL' },
      ],
    },
    {
      step: 4,
      actionName: 'If Dictionary Value Has Any Value',
      category: 'Save to Photos',
      summary: 'Fetches the direct MP4 video file, saves it cleanly into Apple Photos, and fires the confirmation banner.',
      parameters: [
        { label: 'Action 4A', value: 'Get Contents of URL (Dictionary Value)' },
        { label: 'Action 4B', value: 'Save to Photo Album → Recents' },
        { label: 'Action 4C', value: 'Show Notification → "Saved by Meet Abu Bakar!"', copyable: true },
      ],
    },
    {
      step: 5,
      actionName: 'Otherwise',
      category: 'Error Fallback',
      summary: 'Displays a clean iOS notification whenever a link is private, expired, or unsupported.',
      parameters: [
        { label: 'Action 5A', value: 'Show Notification → "Could not fetch video. Try another link."', copyable: true },
      ],
    },
  ];
}

export const FASTAPI_BACKEND_CODE = `import asyncio
import ipaddress
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional
from urllib.parse import urlparse

import yt_dlp
from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

CREATOR_NAME = "Meet Abu Bakar"
RATE_LIMIT_REQUESTS = 20
RATE_LIMIT_WINDOW_SECONDS = 60

PLATFORM_HOST_ALLOWLIST: Dict[str, tuple[str, ...]] = {
    "YouTube": ("youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"),
    "Instagram": ("instagram.com", "www.instagram.com", "m.instagram.com"),
    "TikTok": ("tiktok.com", "www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"),
    "Facebook": ("facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch"),
    "X": ("x.com", "www.x.com", "twitter.com", "www.twitter.com"),
}

app = FastAPI(title="Meet Abu Bakar - Public iOS Video Downloader API")
extraction_semaphore = asyncio.Semaphore(24)
rate_buckets: Dict[str, Deque[float]] = defaultdict(deque)

class DownloadRequest(BaseModel):
    url: str = Field(..., min_length=10, max_length=2048)

@app.post("/api/v1/download")
async def download_video(payload: DownloadRequest, request: Request, response: Response):
    # Rate limiting + host allowlist validation + async yt-dlp HD MP4 extraction
    # Full production implementation is saved at /backend/main.py
    ...
    return {
        "status": "success",
        "creator": CREATOR_NAME,
        "title": title,
        "download_url": download_url,
    }`;

export const FASTAPI_DEPLOY_COMMANDS = `# 1. Install dependencies
pip install -r backend/requirements.txt

# 2. Run multi-worker production server (handles thousands of iPhones)
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --workers 4

# Or deploy via Docker
docker build -t meet-abu-bakar-api ./backend
docker run -p 8000:8000 meet-abu-bakar-api`;
