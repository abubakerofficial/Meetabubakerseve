import { Youtube, Instagram, Music2 } from 'lucide-react';

const SOCIAL_LINKS = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@MeetAbuBakar',
    icon: Youtube,
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@meetabubakar',
    icon: Music2,
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/meetabubakar',
    icon: Instagram,
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#0A0A0A] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-sm text-neutral-300">
            Developed &amp; Maintained by{' '}
            <strong className="font-semibold text-white">Abu Bakar</strong>{' '}
            <span className="mx-1.5 text-neutral-600" aria-hidden="true">
              |
            </span>{' '}
            <span className="text-[#E50914] font-semibold">Meet Abu Bakar</span>
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Meet Abu Bakar Saver · Public iOS Shortcuts Video Downloader
          </p>
        </div>

        <div className="flex items-center gap-3">
          {SOCIAL_LINKS.map((social) => {
            const Icon = social.icon;
            return (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Meet Abu Bakar on ${social.name}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/[0.08] bg-[#141414] px-3.5 py-2 text-xs font-medium text-neutral-300 transition-colors hover:border-[#E50914]/60 hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E50914]"
              >
                <Icon className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                <span>{social.name}</span>
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
