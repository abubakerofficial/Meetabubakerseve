import { useState } from 'react';
import { Share, CheckCircle2, Smartphone } from 'lucide-react';

const INSTALL_IMAGE_PATH = '/src/assets/images/guide_shortcut_install_1796154782165.jpg';
const CAMERA_ROLL_IMAGE_PATH = '/src/assets/images/guide_camera_roll_1796154790945.jpg';

const STEPS = [
  {
    number: '01',
    title: 'Tap Install',
    description:
      'Click "Install Shortcut on iPhone" above and tap "Add Shortcut" inside Apple\'s Shortcuts app.',
    detail: 'Opens directly in Apple Shortcuts via iCloud — zero sideloading or third-party profiles.',
  },
  {
    number: '02',
    title: 'Share Any Video',
    description:
      'Open YouTube, Instagram, or TikTok, tap the Share icon on any video/reel.',
    detail: 'Works seamlessly with Facebook Watch links, X posts, Reels, and Shorts too.',
  },
  {
    number: '03',
    title: 'Select Meet Abu Bakar Saver',
    description:
      'Tap "Meet Abu Bakar Saver" from the share menu, tap "Always Allow" on the first run, and the HD video saves automatically to your Photos.',
    detail: 'Subsequent saves run silently in the background and trigger a clean completion banner.',
  },
] as const;

export function InstallGuide() {
  const [img1Error, setImg1Error] = useState(false);
  const [img2Error, setImg2Error] = useState(false);

  return (
    <section id="how-it-works" className="scroll-mt-16 border-b border-white/[0.08] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-semibold text-[#E50914]">How It Works</p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Three steps from first install to Full HD in Photos
          </h2>
          <p className="mt-3 text-base text-neutral-400">
            Configure once on your iPhone in under 20 seconds. Every video after that takes a
            single tap from the native iOS Share Sheet.
          </p>
        </div>

        {/* Asymmetric Editorial Grid: avoids repetitive 3-equal-column cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Step 01 Wide Feature Card */}
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141414] lg:col-span-7 flex flex-col justify-between">
            <div className="p-6 sm:p-8">
              <span className="font-mono text-sm font-medium text-[#E50914] tabular-nums">
                {STEPS[0].number}.
              </span>
              <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white">
                {STEPS[0].title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-neutral-200">
                {STEPS[0].description}
              </p>
              <p className="mt-2 text-sm text-neutral-400">{STEPS[0].detail}</p>
            </div>
            <div className="relative h-52 sm:h-60 w-full border-t border-white/[0.06] bg-[#0F0F0F]">
              {!img1Error ? (
                <img
                  src={INSTALL_IMAGE_PATH}
                  alt="Matte black titanium smartphone edge with crimson light reflection"
                  referrerPolicy="no-referrer"
                  onError={() => setImg1Error(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#191919] to-[#0E0E0E]">
                  <Smartphone className="h-10 w-10 text-[#E50914]" aria-hidden="true" />
                </div>
              )}
            </div>
          </article>

          {/* Step 02 + Interactive Share Sheet Preview */}
          <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#141414] p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="font-mono text-sm font-medium text-[#E50914] tabular-nums">
                {STEPS[1].number}.
              </span>
              <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white">
                {STEPS[1].title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-neutral-200">
                {STEPS[1].description}
              </p>
              <p className="mt-2 text-sm text-neutral-400">{STEPS[1].detail}</p>
            </div>

            {/* Clean iOS Share Sheet visual representation (no nested cards-within-cards clutter) */}
            <div className="mt-8 border-t border-white/[0.08] pt-6">
              <p className="text-xs font-medium text-neutral-500">iOS Share Sheet Action Preview</p>
              <div className="mt-3 divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-[#0F0F0F]">
                <div className="flex items-center justify-between px-4 py-3 text-sm text-neutral-400">
                  <span>Copy Link</span>
                  <Share className="h-4 w-4 text-neutral-500" aria-hidden="true" />
                </div>
                <div className="flex items-center justify-between bg-[#E50914]/12 px-4 py-3 text-sm font-semibold text-white">
                  <span>Meet Abu Bakar Saver</span>
                  <span className="font-mono text-xs text-[#E50914]">HD MP4</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3 text-sm text-neutral-400">
                  <span>Save to Photo Album (Recents)</span>
                  <CheckCircle2 className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                </div>
              </div>
            </div>
          </article>

          {/* Step 03 Full-Width Bottom Feature Split */}
          <article className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141414] lg:col-span-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
                <span className="font-mono text-sm font-medium text-[#E50914] tabular-nums">
                  {STEPS[2].number}.
                </span>
                <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white">
                  {STEPS[2].title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-neutral-200">
                  {STEPS[2].description}
                </p>
                <p className="mt-2 text-sm text-neutral-400">{STEPS[2].detail}</p>

                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/[0.08] pt-5 text-xs sm:text-sm text-neutral-300">
                  <span>Full HD 1080p MP4</span>
                  <span className="text-neutral-600" aria-hidden="true">
                    ·
                  </span>
                  <span>Zero Watermark</span>
                  <span className="text-neutral-600" aria-hidden="true">
                    ·
                  </span>
                  <span>Notification: &ldquo;Saved by Meet Abu Bakar!&rdquo;</span>
                </div>
              </div>

              <div className="relative min-h-[220px] border-t border-white/[0.06] lg:border-t-0 lg:border-l lg:col-span-5 bg-[#0F0F0F]">
                {!img2Error ? (
                  <img
                    src={CAMERA_ROLL_IMAGE_PATH}
                    alt="Black smartphone beside cinema optics representing direct Full HD camera roll output"
                    referrerPolicy="no-referrer"
                    onError={() => setImg2Error(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#191919] to-[#0E0E0E]">
                    <CheckCircle2 className="h-10 w-10 text-[#E50914]" aria-hidden="true" />
                  </div>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
