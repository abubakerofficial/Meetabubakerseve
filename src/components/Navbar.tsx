import { ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  shortcutUrl: string;
  onSelectBlueprintTab: (tab: 'shortcut' | 'fastapi') => void;
}

export function Navbar({ shortcutUrl, onSelectBlueprintTab }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-14 border-b border-white/[0.08] bg-[#0A0A0A]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E50914]"
        >
          Meet Abu Bakar
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-neutral-400"
        >
          <a
            href="#how-it-works"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E50914]"
          >
            How It Works
          </a>
          <a
            href="#live-api"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E50914]"
          >
            Live API
          </a>
          <a
            href="#blueprint"
            onClick={() => onSelectBlueprintTab('shortcut')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E50914]"
          >
            Blueprint
          </a>
          <a
            href="#blueprint"
            onClick={() => onSelectBlueprintTab('fastapi')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E50914]"
          >
            FastAPI
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <a
            href={shortcutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#E50914] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#FF1F2B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Install Shortcut</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
