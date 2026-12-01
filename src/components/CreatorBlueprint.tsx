import { useState } from 'react';
import type { FormEvent } from 'react';
import { Copy, Check, Link2, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  FASTAPI_BACKEND_CODE,
  FASTAPI_DEPLOY_COMMANDS,
  getShortcutBlueprintBlocks,
} from '../lib/blueprintData';
import { DEFAULT_ICLOUD_SHORTCUT_URL, validateIcloudShortcutUrl } from '../lib/videoUrl';

interface CreatorBlueprintProps {
  activeTab: 'shortcut' | 'fastapi';
  onTabChange: (tab: 'shortcut' | 'fastapi') => void;
  shortcutUrl: string;
  onUpdateShortcutUrl: (nextUrl: string) => void;
}

export function CreatorBlueprint({
  activeTab,
  onTabChange,
  shortcutUrl,
  onUpdateShortcutUrl,
}: CreatorBlueprintProps) {
  const [draftUrl, setDraftUrl] = useState(shortcutUrl);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [urlSaved, setUrlSaved] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://YOUR-DOMAIN.com';
  const liveEndpoint = `${origin}/api/v1/download`;
  const blueprintBlocks = getShortcutBlueprintBlocks(liveEndpoint);

  async function handleCopy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  }

  function handleApplyShortcutUrl(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setUrlSaved(false);
    const validation = validateIcloudShortcutUrl(draftUrl);
    if (!validation.valid) {
      setUrlError(validation.error);
      return;
    }
    setUrlError(null);
    setDraftUrl(validation.url);
    onUpdateShortcutUrl(validation.url);
    setUrlSaved(true);
  }

  function handleResetUrl() {
    setDraftUrl(DEFAULT_ICLOUD_SHORTCUT_URL);
    setUrlError(null);
    setUrlSaved(false);
    onUpdateShortcutUrl(DEFAULT_ICLOUD_SHORTCUT_URL);
  }

  return (
    <section id="blueprint" className="scroll-mt-16 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#E50914]">Creator Blueprint</p>
            <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Assemble once in Apple Shortcuts and publish via iCloud
            </h2>
            <p className="mt-3 text-base text-neutral-400">
              Exact iOS Shortcut action blocks for Abu Bakar plus the production Python FastAPI
              backend for high-concurrency public traffic.
            </p>
          </div>

          {/* Interactive Segmented Control */}
          <div
            role="tablist"
            aria-label="Blueprint sections"
            className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto items-center gap-1 rounded-xl border border-white/[0.08] bg-[#141414] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'shortcut'}
              onClick={() => onTabChange('shortcut')}
              className={`min-h-[42px] rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E50914] ${
                activeTab === 'shortcut'
                  ? 'bg-[#E50914] text-white'
                  : 'bg-transparent text-neutral-400 hover:text-white'
              }`}
            >
              iOS Shortcut Blueprint
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'fastapi'}
              onClick={() => onTabChange('fastapi')}
              className={`min-h-[42px] rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E50914] ${
                activeTab === 'fastapi'
                  ? 'bg-[#E50914] text-white'
                  : 'bg-transparent text-neutral-400 hover:text-white'
              }`}
            >
              Python FastAPI Backend
            </button>
          </div>
        </div>

        {activeTab === 'shortcut' ? (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* 5 Exact Apple Shortcuts Action Blocks */}
            <div className="space-y-4 lg:col-span-8">
              {blueprintBlocks.map((block) => (
                <div
                  key={block.step}
                  className="rounded-2xl border border-white/[0.08] bg-[#141414] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-white">
                      <span className="mr-2 font-mono text-sm text-[#E50914] tabular-nums">
                        0{block.step}.
                      </span>
                      {block.actionName}
                    </h3>
                    <span className="text-xs font-medium text-neutral-500">{block.category}</span>
                  </div>

                  <p className="mt-2 text-sm text-neutral-400">{block.summary}</p>

                  <dl className="mt-4 divide-y divide-white/[0.06] border-t border-white/[0.08]">
                    {block.parameters.map((param) => {
                      const copyKey = `step-${block.step}-${param.label}`;
                      return (
                        <div
                          key={param.label}
                          className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <dt className="text-xs font-medium text-neutral-400 shrink-0">
                            {param.label}
                          </dt>
                          <dd className="flex items-center justify-between gap-2 min-w-0 sm:justify-end">
                            <code className="truncate font-mono text-xs text-neutral-100">
                              {param.value}
                            </code>
                            {param.copyable && (
                              <button
                                type="button"
                                aria-label={`Copy ${param.label}`}
                                onClick={() => void handleCopy(copyKey, param.value)}
                                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-white/10 bg-[#0A0A0A] text-neutral-300 transition-colors hover:border-white/30 hover:text-white shrink-0 cursor-pointer"
                              >
                                {copiedId === copyKey ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                            )}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              ))}
            </div>

            {/* Publish Live iCloud Shortcut Link Configurator */}
            <aside className="lg:col-span-4">
              <div className="sticky top-20 rounded-2xl border border-white/[0.08] bg-[#141414] p-6">
                <div className="flex items-center gap-2 text-white">
                  <Link2 className="h-5 w-5 text-[#E50914]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">Publish iCloud Link</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  Once you build <strong className="text-white">Meet Abu Bakar Saver</strong> in
                  Apple Shortcuts, tap Share &rarr; Copy iCloud Link and paste it here to update the
                  install buttons across this site.
                </p>

                <form onSubmit={handleApplyShortcutUrl} noValidate className="mt-5 space-y-3">
                  <label
                    htmlFor="icloud-url-input"
                    className="block text-xs font-medium text-neutral-300"
                  >
                    Public iCloud Shortcut URL
                  </label>
                  <input
                    id="icloud-url-input"
                    type="url"
                    value={draftUrl}
                    onChange={(e) => {
                      setDraftUrl(e.target.value);
                      setUrlSaved(false);
                    }}
                    placeholder="https://www.icloud.com/shortcuts/..."
                    className="min-h-[46px] w-full rounded-xl border border-white/12 bg-[#0A0A0A] px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-neutral-600 focus:border-[#E50914] focus:outline-none"
                  />

                  {urlError && (
                    <p
                      role="alert"
                      data-testid="icloud-url-error"
                      className="flex items-start gap-2 text-xs text-[#FF4D56]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{urlError}</span>
                    </p>
                  )}

                  {urlSaved && !urlError && (
                    <p
                      role="status"
                      data-testid="icloud-url-saved"
                      className="flex items-start gap-2 text-xs text-emerald-400"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Install buttons updated to your public iCloud Shortcut link.</span>
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="submit"
                      className="min-h-[44px] flex-1 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF1F2B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Apply Link
                    </button>
                    <button
                      type="button"
                      onClick={handleResetUrl}
                      aria-label="Reset shortcut URL to default"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/12 bg-[#0A0A0A] text-neutral-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>

                <div className="mt-6 border-t border-white/[0.08] pt-5">
                  <p className="text-xs font-medium text-neutral-400">Active Endpoint for Step 2</p>
                  <div className="mt-2 flex min-w-0 items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-lg border border-white/[0.06] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-neutral-200">
                      {liveEndpoint}
                    </code>
                    <button
                      type="button"
                      aria-label="Copy live API endpoint"
                      onClick={() => void handleCopy('sidebar-endpoint', liveEndpoint)}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/12 bg-[#0A0A0A] text-neutral-300 hover:border-white/30 hover:text-white cursor-pointer"
                    >
                      {copiedId === 'sidebar-endpoint' ? (
                        <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          /* Tab 2: Production Python FastAPI + yt-dlp Backend */
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-white/[0.08] bg-[#141414] p-6 sm:p-8 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    FastAPI + yt-dlp Public API
                  </h3>
                  <p className="mt-1 text-xs text-neutral-400">
                    Full source included in repository at{' '}
                    <code className="font-mono text-neutral-200">backend/main.py</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy('fastapi-code', FASTAPI_BACKEND_CODE)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/12 bg-[#0A0A0A] px-3.5 py-2 text-xs font-medium text-neutral-200 hover:border-white/30 hover:text-white cursor-pointer"
                >
                  {copiedId === 'fastapi-code' ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span>Copied Snippet</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Python Code</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="mt-4 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4 font-mono text-xs leading-relaxed text-neutral-200">
                {FASTAPI_BACKEND_CODE}
              </pre>
            </div>

            <div className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#141414] p-6">
                <h3 className="font-display text-lg font-bold text-white">
                  Multi-User Concurrency Specs
                </h3>
                <dl className="mt-4 divide-y divide-white/[0.06] text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-neutral-400">Runtime</dt>
                    <dd className="font-mono text-xs text-white">FastAPI + Uvicorn (4 workers)</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-neutral-400">Extractor</dt>
                    <dd className="font-mono text-xs text-white">yt-dlp (Async Threadpool)</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-neutral-400">Rate Limit</dt>
                    <dd className="font-mono text-xs text-white tabular-nums">20 req / 60s / IP</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-neutral-400">URL Safety</dt>
                    <dd className="font-mono text-xs text-white">5-Platform Host Allowlist</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-neutral-400">Stream Priority</dt>
                    <dd className="font-mono text-xs text-white">Best HD MP4 + Audio</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#141414] p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-white">Deploy Commands</h3>
                  <button
                    type="button"
                    aria-label="Copy deploy commands"
                    onClick={() => void handleCopy('deploy-cmd', FASTAPI_DEPLOY_COMMANDS)}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-white/12 bg-[#0A0A0A] text-neutral-300 hover:border-white/30 hover:text-white cursor-pointer"
                  >
                    {copiedId === 'deploy-cmd' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <pre className="mt-3 overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0A0A0A] p-4 font-mono text-xs leading-relaxed text-neutral-300">
                  {FASTAPI_DEPLOY_COMMANDS}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
