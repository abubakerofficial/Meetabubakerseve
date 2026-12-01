import { useState } from 'react';
import type { FormEvent } from 'react';
import { Copy, Check, AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { SUPPORTED_PLATFORMS } from '../lib/videoUrl';

interface ApiSuccessPayload {
  status: 'success';
  creator: string;
  platform?: string;
  title: string;
  quality?: string;
  download_url: string;
  mode?: string;
}

interface ApiErrorPayload {
  status: 'error';
  message: string;
}

type ApiResponsePayload = ApiSuccessPayload | ApiErrorPayload;

export function ApiTester() {
  const [urlInput, setUrlInput] = useState<string>(SUPPORTED_PLATFORMS[0].sampleUrl);
  const [loading, setLoading] = useState(false);
  const [httpStatus, setHttpStatus] = useState<number | null>(null);
  const [rateRemaining, setRateRemaining] = useState<string | null>(null);
  const [rateLimit, setRateLimit] = useState<string | null>(null);
  const [responsePayload, setResponsePayload] = useState<ApiResponsePayload | null>(null);
  const [copiedField, setCopiedField] = useState<'json' | 'url' | null>(null);

  async function executeRequest(targetUrl: string) {
    setLoading(true);
    setCopiedField(null);

    try {
      const res = await fetch('/api/v1/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });

      setHttpStatus(res.status);
      setRateRemaining(res.headers.get('X-RateLimit-Remaining'));
      setRateLimit(res.headers.get('X-RateLimit-Limit'));

      const data = (await res.json()) as ApiResponsePayload;
      setResponsePayload(data);
    } catch {
      setHttpStatus(500);
      setResponsePayload({
        status: 'error',
        message: 'Could not reach the extraction endpoint. Please retry.',
      });
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void executeRequest(urlInput);
  }

  function handleQuickSelect(sampleUrl: string) {
    setUrlInput(sampleUrl);
    void executeRequest(sampleUrl);
  }

  async function copyText(text: string, field: 'json' | 'url') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  }

  const formattedJson = responsePayload ? JSON.stringify(responsePayload, null, 2) : null;

  return (
    <section id="live-api" className="scroll-mt-16 border-b border-white/[0.08] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#E50914]">Live Extraction API</p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Test the public POST /api/v1/download endpoint
            </h2>
            <p className="mt-3 text-base text-neutral-400">
              Every iPhone running Meet Abu Bakar Saver sends the shared link to this endpoint and
              receives a clean direct MP4 JSON response with per-IP rate limiting.
            </p>
          </div>

          <p className="font-mono text-xs text-neutral-400 tabular-nums">
            POST /api/v1/download · JSON · 20 req / 60s per IP
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Request Builder */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#141414] p-6 sm:p-8 lg:col-span-6">
            <form onSubmit={handleSubmit} noValidate>
              <label
                htmlFor="video-url-input"
                className="block text-sm font-medium text-neutral-200"
              >
                Shared Video URL
              </label>
              <p className="mt-1 text-xs text-neutral-400">
                Paste a public link from YouTube, Instagram, TikTok, Facebook, or X.
              </p>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  id="video-url-input"
                  name="url"
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://www.tiktok.com/@creator/video/..."
                  autoComplete="off"
                  spellCheck={false}
                  className="min-h-[48px] flex-1 rounded-xl border border-white/12 bg-[#0A0A0A] px-4 py-3 font-mono text-sm text-white placeholder:text-neutral-600 focus:border-[#E50914] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#E50914] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF1F2B] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Extracting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Test Endpoint</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <p className="text-xs font-medium text-neutral-400">Quick-Test Platform Samples</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUPPORTED_PLATFORMS.map((platform) => (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => handleQuickSelect(platform.sampleUrl)}
                    className="min-h-[40px] rounded-lg border border-white/10 bg-[#0F0F0F] px-3.5 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-[#E50914]/60 hover:text-white whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E50914]"
                  >
                    {platform.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    handleQuickSelect('https://www.instagram.com/reel/private/restricted-demo')
                  }
                  className="min-h-[40px] rounded-lg border border-white/10 bg-[#0F0F0F] px-3.5 py-2 text-xs font-medium text-neutral-400 transition-colors hover:border-[#E50914]/60 hover:text-white whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E50914]"
                >
                  Invalid / Private Test
                </button>
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-5">
              <p className="text-xs font-medium text-neutral-400">Request Payload Sent by iPhone</p>
              <pre className="mt-2 max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4 font-mono text-xs leading-relaxed text-neutral-300">
{`POST /api/v1/download
Content-Type: application/json

{
  "url": "${urlInput.replace(/"/g, '\\"')}"
}`}
              </pre>
            </div>
          </div>

          {/* Live Response Output */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#141414] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-neutral-200">JSON Response</p>
                {httpStatus !== null && (
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span
                      data-testid="api-http-status"
                      className={
                        httpStatus >= 200 && httpStatus < 300
                          ? 'text-emerald-400'
                          : 'text-[#FF4D56]'
                      }
                    >
                      HTTP {httpStatus}
                    </span>
                    {rateRemaining !== null && rateLimit !== null && (
                      <span className="text-neutral-500">
                        Quota: {rateRemaining}/{rateLimit}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {!responsePayload && !loading && (
                <div className="mt-4 flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0A0A0A] p-6 text-center">
                  <p className="text-sm font-medium text-neutral-300">Ready to test</p>
                  <p className="mt-1 max-w-xs text-xs text-neutral-500">
                    Click Test Endpoint or choose any platform sample to inspect the live JSON
                    output returned to Apple Shortcuts.
                  </p>
                </div>
              )}

              {loading && (
                <div className="mt-4 flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-6 text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-[#E50914]" aria-hidden="true" />
                  <p className="mt-3 text-sm text-neutral-300">
                    Validating link &amp; resolving HD MP4 stream...
                  </p>
                </div>
              )}

              {!loading && responsePayload && (
                <div className="mt-4 space-y-4">
                  {responsePayload.status === 'success' ? (
                    <div
                      role="status"
                      data-testid="api-result-banner"
                      className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white">
                          Success · {responsePayload.platform ?? 'Video'} Stream Ready
                        </p>
                        <p className="mt-0.5 truncate text-xs text-neutral-300">
                          {responsePayload.title}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div
                      role="alert"
                      data-testid="api-result-banner"
                      className="flex items-start gap-3 rounded-xl border border-[#E50914]/40 bg-[#E50914]/10 p-4"
                    >
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#FF4D56]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">
                          Error · {responsePayload.message}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-300">
                          Apple Shortcuts handles this cleanly with the notification: &ldquo;Could
                          not fetch video. Try another link.&rdquo;
                        </p>
                      </div>
                    </div>
                  )}

                  <pre
                    data-testid="api-json-output"
                    className="max-w-full overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-white/[0.08] bg-[#0A0A0A] p-4 font-mono text-xs leading-relaxed text-neutral-200"
                  >
                    {formattedJson}
                  </pre>
                </div>
              )}
            </div>

            {responsePayload && !loading && (
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => formattedJson && void copyText(formattedJson, 'json')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/12 bg-[#0F0F0F] px-4 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                >
                  {copiedField === 'json' ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span>Copied JSON</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>

                {responsePayload.status === 'success' && (
                  <button
                    type="button"
                    onClick={() => void copyText(responsePayload.download_url, 'url')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/12 bg-[#0F0F0F] px-4 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                  >
                    {copiedField === 'url' ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                        <span>Copied MP4 URL</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy download_url</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
