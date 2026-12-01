import { useState } from 'react';
import { Download, Smartphone, ArrowDown } from 'lucide-react';
import { SUPPORTED_PLATFORMS } from '../lib/videoUrl';

interface HeroSectionProps {
  shortcutUrl: string;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_iphone_cybernetic_1796154782438.jpg';

export function HeroSection({ shortcutUrl }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="top" className="relative border-b border-white/[0.08] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Core Proposition & Primary Conversion */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-neutral-300">
              <span className="text-[#E50914] font-semibold">Public Release</span>
              <span className="mx-2 text-neutral-600" aria-hidden="true">
                ·
              </span>
              <span>Works on Any iPhone (iOS 16 – 18+)</span>
            </p>

            <h1
              className="mt-4 font-display font-bold tracking-tight text-white [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)', lineHeight: 1.06 }}
            >
              Install Meet Abu Bakar Saver on Your iPhone
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-neutral-300">
              Just like R Download — install once from this page and download any video from
              YouTube, Instagram, TikTok, Facebook, or X in Full HD without watermark directly from
              your iPhone Share Sheet.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <a
                href={shortcutUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-install-cta"
                className="crimson-cta-glow inline-flex min-h-[52px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#E50914] px-7 py-3.5 text-base font-semibold text-white transition-all duration-150 hover:bg-[#FF1F2B] active:scale-[0.99] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                <span>Install Shortcut on iPhone</span>
              </a>

              <a
                href="#live-api"
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#141414] px-5 py-3 text-sm font-medium text-neutral-200 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E50914]"
              >
                <span>Test Download API</span>
                <ArrowDown className="h-4 w-4 text-neutral-400" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-neutral-400">
              <span className="font-medium text-neutral-200 whitespace-nowrap">100% Free</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">No App Store Needed</span>
              <span className="hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="whitespace-nowrap">Direct Camera Roll Save</span>
            </div>

            <div className="mt-8 border-t border-white/[0.08] pt-6">
              <p className="text-xs font-medium text-neutral-500">Supported iOS Share Sheet Platforms</p>
              <ul className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-neutral-200">
                {SUPPORTED_PLATFORMS.map((platform) => (
                  <li key={platform.id} className="whitespace-nowrap">
                    {platform.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Bespoke Dark Titanium Hardware Visual */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141414]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Matte black titanium iPhone lit with subtle crimson rim light for Meet Abu Bakar Saver"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1A090A] via-[#141414] to-[#0A0A0A] p-8 text-center">
                  <Smartphone className="h-12 w-12 text-[#E50914]" aria-hidden="true" />
                  <p className="mt-4 font-display text-lg font-bold text-white">
                    Meet Abu Bakar Saver
                  </p>
                  <p className="mt-1 text-sm text-neutral-400">Native Apple Shortcuts Integration</p>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-xs font-medium text-neutral-300">
                  Meet Abu Bakar Saver
                  <span className="mx-2 text-neutral-500" aria-hidden="true">
                    ·
                  </span>
                  Native Share Sheet
                </p>
                <p className="mt-1 font-display text-base sm:text-lg font-semibold text-white">
                  One tap from any reel or video straight to Recents
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
