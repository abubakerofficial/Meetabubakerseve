import asyncio
import ipaddress
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional
from urllib.parse import urlparse

import yt_dlp
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

CREATOR_NAME = "Meet Abu Bakar"
RATE_LIMIT_REQUESTS = 20
RATE_LIMIT_WINDOW_SECONDS = 60
MAX_CONCURRENT_EXTRACTIONS = 24

PLATFORM_HOST_ALLOWLIST: Dict[str, tuple[str, ...]] = {
    "YouTube": ("youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "music.youtube.com"),
    "Instagram": ("instagram.com", "www.instagram.com", "m.instagram.com"),
    "TikTok": ("tiktok.com", "www.tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"),
    "Facebook": ("facebook.com", "www.facebook.com", "m.facebook.com", "web.facebook.com", "fb.watch", "www.fb.watch"),
    "X": ("x.com", "www.x.com", "mobile.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"),
}

app = FastAPI(
    title="Meet Abu Bakar - Public iOS Video Downloader API",
    version="1.0.0",
    description="High-concurrency public video extraction API for the Meet Abu Bakar Saver iOS Shortcut.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

extraction_semaphore = asyncio.Semaphore(MAX_CONCURRENT_EXTRACTIONS)
rate_buckets: Dict[str, Deque[float]] = defaultdict(deque)


class DownloadRequest(BaseModel):
    url: str = Field(..., min_length=10, max_length=2048)


def detect_supported_platform(raw_url: str) -> tuple[str, str]:
    """Validate URL strictly against SSRF vectors and supported public video hosts."""
    trimmed = raw_url.strip()
    if not trimmed or trimmed.startswith("-") or any(ch.isspace() for ch in trimmed):
        raise ValueError("Invalid or private link")

    parsed = urlparse(trimmed)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Invalid or private link")
    if parsed.username or parsed.password:
        raise ValueError("Invalid or private link")
    if parsed.port not in (None, 80, 443):
        raise ValueError("Invalid or private link")

    hostname = (parsed.hostname or "").lower()
    if not hostname or hostname in ("localhost", "127.0.0.1", "::1"):
        raise ValueError("Invalid or private link")

    try:
        ipaddress.ip_address(hostname)
        raise ValueError("Invalid or private link")
    except ValueError as exc:
        if str(exc) == "Invalid or private link":
            raise

    if len(parsed.path) <= 1 and not parsed.query:
        raise ValueError("Invalid or private link")

    for platform, hosts in PLATFORM_HOST_ALLOWLIST.items():
        if hostname in hosts:
            normalized = parsed._replace(scheme="https", fragment="").geturl()
            return platform, normalized

    raise ValueError("Invalid or private link")


def check_rate_limit(client_ip: str) -> tuple[bool, int, int]:
    now = time.monotonic()
    cutoff = now - RATE_LIMIT_WINDOW_SECONDS
    bucket = rate_buckets[client_ip]

    while bucket and bucket[0] <= cutoff:
        bucket.popleft()

    if len(bucket) >= RATE_LIMIT_REQUESTS:
        retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - bucket[0])) + 1)
        return False, 0, retry_after

    bucket.append(now)
    remaining = max(0, RATE_LIMIT_REQUESTS - len(bucket))
    return True, remaining, 0


def extract_mp4_sync(normalized_url: str) -> tuple[str, str]:
    ydl_opts = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "skip_download": True,
        "socket_timeout": 12,
        "format": "best[ext=mp4][acodec!=none][vcodec!=none]/best[ext=mp4]/best",
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(normalized_url, download=False)

    if not isinstance(info, dict):
        raise ValueError("Invalid or private link")

    title = str(info.get("title") or "HD Video")[:180]
    direct_url: Optional[str] = info.get("url")

    if not direct_url or not direct_url.startswith("https://"):
        formats = info.get("formats") or []
        mp4_streams = [
            f
            for f in formats
            if isinstance(f, dict)
            and isinstance(f.get("url"), str)
            and f["url"].startswith("https://")
            and f.get("ext") == "mp4"
            and f.get("vcodec") != "none"
            and f.get("acodec") != "none"
            and f.get("protocol") not in ("m3u8", "m3u8_native")
        ]
        mp4_streams.sort(key=lambda item: item.get("height") or 0, reverse=True)
        if mp4_streams:
            direct_url = mp4_streams[0]["url"]

    if not direct_url or not direct_url.startswith("https://"):
        raise ValueError("Invalid or private link")

    return title, direct_url


@app.get("/api/v1/health")
async def health():
    return {
        "status": "ok",
        "creator": CREATOR_NAME,
        "platforms": list(PLATFORM_HOST_ALLOWLIST.keys()),
    }


@app.post("/api/v1/download")
async def download_video(payload: DownloadRequest, request: Request, response: Response):
    forwarded_for = request.headers.get("x-forwarded-for", "")
    client_ip = forwarded_for.split(",")[0].strip() if forwarded_for else (request.client.host if request.client else "unknown")

    allowed, remaining, retry_after = check_rate_limit(client_ip)
    response.headers["X-RateLimit-Limit"] = str(RATE_LIMIT_REQUESTS)
    response.headers["X-RateLimit-Remaining"] = str(remaining)

    if not allowed:
        return JSONResponse(
            status_code=429,
            headers={"Retry-After": str(retry_after)},
            content={
                "status": "error",
                "message": "Too many requests. Please wait a moment and try again.",
            },
        )

    try:
        platform, normalized_url = detect_supported_platform(payload.url)
    except ValueError:
        return JSONResponse(
            status_code=400,
            content={"status": "error", "message": "Invalid or private link"},
        )

    try:
        async with extraction_semaphore:
            title, download_url = await asyncio.wait_for(
                asyncio.to_thread(extract_mp4_sync, normalized_url),
                timeout=18.0,
            )
    except Exception:
        return JSONResponse(
            status_code=422,
            content={"status": "error", "message": "Invalid or private link"},
        )

    return {
        "status": "success",
        "creator": CREATOR_NAME,
        "platform": platform,
        "title": title,
        "download_url": download_url,
    }


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"status": "error", "message": "Invalid or private link"},
    )
