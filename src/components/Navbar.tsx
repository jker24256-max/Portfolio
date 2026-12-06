import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';

export interface ScrollChapter {
  id: string;
  label: string;
  progress: number;
}

export const SCROLL_CHAPTERS: ScrollChapter[] = [
  { id: 'intro', label: 'Intro', progress: 0.0 },
  { id: 'about', label: 'About', progress: 0.2 },
  { id: 'principles', label: 'Principles', progress: 0.35 },
  { id: 'skills', label: 'Skills', progress: 0.5 },
  { id: 'projects', label: 'Projects', progress: 0.64 },
  { id: 'journey', label: 'Journey', progress: 0.85 },
  { id: 'contact', label: 'Contact', progress: 0.98 },
];

interface NavbarProps {
  activeChapterId: string;
  onJumpToProgress: (progress: number) => void;
}

const NAV_CHAPTERS = SCROLL_CHAPTERS.filter((c) =>
  ['about', 'skills', 'projects', 'journey', 'contact'].includes(c.id),
);

export function Navbar({ activeChapterId, onJumpToProgress }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleJump = (progress: number) => {
    setMobileOpen(false);
    onJumpToProgress(progress);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-800/45 bg-[#06080F]/65 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#intro"
          onClick={(e) => {
            e.preventDefault();
            handleJump(0);
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm"
        >
          {PORTFOLIO_PROFILE.handle}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Voyage chapters" className="hidden md:flex items-center gap-7">
          {NAV_CHAPTERS.map((item) => {
            const isActive = activeChapterId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleJump(item.progress);
                }}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm ${
                  isActive ? 'text-sky-300' : 'text-slate-300 hover:text-slate-50'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleJump(0.98)}
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors duration-150 hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06080F]"
          >
            Get in Touch
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-200 transition-colors hover:border-slate-700 hover:text-white md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800/70 bg-[#06080F]/95 px-6 py-4 md:hidden">
          <nav aria-label="Mobile voyage navigation" className="flex flex-col gap-2">
            {NAV_CHAPTERS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleJump(item.progress);
                }}
                className="flex min-h-[44px] items-center text-sm font-medium text-slate-200 hover:text-sky-300"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => handleJump(0.98)}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-sky-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-300"
            >
              Get in Touch
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
