import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Maximize2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useTransform, type MotionValue } from 'motion/react';
import { PORTFOLIO_PROFILE, type ProjectItem } from '../data/portfolioData';
import { CosmicPortrait } from './CosmicPortrait';
import { SCROLL_CHAPTERS } from './Navbar';

interface ScrollJourneyStageProps {
  runwayRef: RefObject<HTMLDivElement | null>;
  smoothProgress: MotionValue<number>;
  activeAct: number;
  onJumpToProgress: (progress: number) => void;
}

interface ScrollActLayerProps {
  progress: MotionValue<number>;
  range: [number, number, number, number];
  isActive: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  children: ReactNode;
}

function ScrollActLayer({
  progress,
  range,
  isActive,
  isFirst = false,
  isLast = false,
  children,
}: ScrollActLayerProps) {
  const [inStart, inEnd, outStart, outEnd] = range;

  const opacity = useTransform(
    progress,
    [inStart, inEnd, outStart, outEnd],
    [isFirst ? 1 : 0, 1, 1, isLast ? 1 : 0],
  );
  const scale = useTransform(
    progress,
    [inStart, inEnd, outStart, outEnd],
    [isFirst ? 1 : 0.93, 1, 1, isLast ? 1 : 1.05],
  );
  const y = useTransform(
    progress,
    [inStart, inEnd, outStart, outEnd],
    [isFirst ? 0 : 42, 0, 0, isLast ? 0 : -42],
  );

  return (
    <motion.div
      style={{ opacity, scale, y }}
      aria-hidden={!isActive}
      className={`will-change-transform absolute inset-0 flex items-center justify-center px-5 pt-14 pb-12 sm:px-8 lg:px-12 ${
        isActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
      }`}
    >
      <div className="w-full max-w-[1320px] max-md:max-h-[calc(100vh-8rem)] max-md:overflow-y-auto md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
    </motion.div>
  );
}

function ProjectTelemetryOverlay({ projectId }: { projectId: string }) {
  if (projectId === 'sentryops') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 600 340"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <circle cx="300" cy="240" r="95" fill="none" stroke="#38bdf8" strokeWidth="0.75" strokeDasharray="3 5" />
        <circle cx="300" cy="240" r="165" fill="none" stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="2 6" />
        <path d="M 110 260 Q 300 90 490 250" fill="none" stroke="#7dd3fc" strokeWidth="1" />
        <path d="M 160 275 Q 300 140 440 270" fill="none" stroke="#38bdf8" strokeWidth="0.75" opacity="0.7" />
      </svg>
    );
  }
  if (projectId === 'ctf-companion') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 600 340"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <polygon points="300,75 385,225 215,225" fill="none" stroke="#7dd3fc" strokeWidth="0.8" />
        <line x1="70" y1="160" x2="265" y2="160" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="335" y1="150" x2="540" y2="115" stroke="#38bdf8" strokeWidth="0.85" />
        <line x1="340" y1="168" x2="540" y2="175" stroke="#94a3b8" strokeWidth="0.75" />
        <line x1="335" y1="185" x2="540" y2="235" stroke="#38bdf8" strokeWidth="0.6" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 340"
      className="animate-orbital-slow pointer-events-none absolute inset-0 h-full w-full opacity-30"
    >
      <circle cx="300" cy="170" r="120" fill="none" stroke="#7dd3fc" strokeWidth="0.8" />
      <ellipse cx="300" cy="170" rx="145" ry="52" fill="none" stroke="#94a3b8" strokeWidth="0.7" />
      <ellipse
        cx="300"
        cy="170"
        rx="145"
        ry="52"
        transform="rotate(55 300 170)"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="0.7"
      />
    </svg>
  );
}

const PROJECT_SCROLL_STOPS = [0.62, 0.685, 0.75];

export function ScrollJourneyStage({
  runwayRef,
  smoothProgress,
  activeAct,
  onJumpToProgress,
}: ScrollJourneyStageProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [projectIndex, setProjectIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const progressTextRef = useRef<HTMLSpanElement | null>(null);

  const projects = PORTFOLIO_PROFILE.projects;
  const activeProject: ProjectItem = projects[projectIndex];

  // Scrub progress readout via direct DOM ref (0 React re-renders) and sync project index on boundaries
  useEffect(() => {
    const unsub = smoothProgress.on('change', (val) => {
      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${Math.round(val * 100)}%`;
      }
      if (val >= 0.56 && val <= 0.8) {
        const nextIdx = val < 0.65 ? 0 : val < 0.72 ? 1 : 2;
        setProjectIndex((prev) => (prev === nextIdx ? prev : nextIdx));
      }
    });
    return () => unsub();
  }, [smoothProgress]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        setProjectIndex((i) => (i + 1) % projects.length);
      } else if (e.key === 'ArrowLeft') {
        setProjectIndex((i) => (i - 1 + projects.length) % projects.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, projects.length]);

  const selectProjectWithScrollSync = (idx: number) => {
    const normalized = ((idx % projects.length) + projects.length) % projects.length;
    setProjectIndex(normalized);
    if (!lightboxOpen) {
      onJumpToProgress(PROJECT_SCROLL_STOPS[normalized]);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.contact.email}`;
    }
  };

  const handleComposeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const mailSubject = encodeURIComponent(
      subject.trim() || `Message from ${senderName.trim() || 'Portfolio Visitor'}`,
    );
    const mailBody = encodeURIComponent(
      `${senderName.trim() ? `From: ${senderName.trim()}\n\n` : ''}${message.trim()}`,
    );
    window.location.href = `mailto:${PORTFOLIO_PROFILE.contact.email}?subject=${mailSubject}&body=${mailBody}`;
  };

  const visibleSkillGroups =
    selectedDomain === 'all'
      ? PORTFOLIO_PROFILE.skills
      : PORTFOLIO_PROFILE.skills.filter((g) => g.id === selectedDomain);

  // Subtle background nebula parallax opacity across the whole flight
  const nebulaOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.22, 0.14, 0.24]);
  const nebulaScale = useTransform(smoothProgress, [0, 1], [1.02, 1.24]);

  return (
    <div ref={runwayRef} className="relative h-[880vh] w-full">
      {/* Single Sticky 100vh Cinema Viewport — Zero Section Dividers */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Continuous Deep-Space Sky Atmosphere Layer */}
        <motion.div
          style={{ opacity: nebulaOpacity, scale: nebulaScale }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={PORTFOLIO_PROFILE.heroImage}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#06080F]/60" />
        </motion.div>

        {/* ACT 0 (0.00 - 0.14): Opening Title & Star-Animated Portrait */}
        <ScrollActLayer progress={smoothProgress} range={[0, 0.01, 0.105, 0.145]} isActive={activeAct === 0} isFirst>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-sky-300/90">
                {PORTFOLIO_PROFILE.name}
                <span className="mx-2 text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-300">{PORTFOLIO_PROFILE.role}</span>
              </p>

              <h1
                style={{ textWrap: 'balance' }}
                className="mt-4 font-display text-[clamp(2.35rem,4.4vw,4.15rem)] font-bold leading-[1.06] tracking-tight text-slate-50"
              >
                {PORTFOLIO_PROFILE.heroHeadline}
              </h1>

              <p className="mt-3 font-mono text-sm tracking-wide text-slate-400 italic">
                {PORTFOLIO_PROFILE.tagline}
              </p>

              <div className="mt-6 max-w-xl space-y-3 text-[15px] leading-relaxed text-slate-300 sm:text-base">
                {PORTFOLIO_PROFILE.heroParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onJumpToProgress(0.2)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap"
                >
                  <span>Begin Voyage</span>
                  <ArrowDown className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs text-slate-400">
                  Scroll continuously to travel through the portfolio
                </span>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <CosmicPortrait label="Founder & CTO · The Technostic Group" />
            </div>
          </div>
        </ScrollActLayer>

        {/* ACT 1 (0.12 - 0.29): About & Founder & CTO of The Technostic Group */}
        <ScrollActLayer progress={smoothProgress} range={[0.115, 0.16, 0.25, 0.295]} isActive={activeAct === 1}>
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="flex justify-center lg:col-span-5 lg:justify-start">
              <CosmicPortrait compact label="Abdul Muhaymin Nawaz · Founder & CTO" />
            </div>

            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-sky-400">01 · About</p>
              <h2
                style={{ textWrap: 'balance' }}
                className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
              >
                Curious mind, hands-on builder.
              </h2>

              <div className="mt-4 max-w-2xl space-y-2.5 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                {PORTFOLIO_PROFILE.aboutParagraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </ScrollActLayer>

        {/* ACT 2 (0.265 - 0.445): Personal Principles */}
        <ScrollActLayer progress={smoothProgress} range={[0.265, 0.31, 0.40, 0.445]} isActive={activeAct === 2}>
          <div>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs text-sky-400">02 · Philosophy</p>
                <h2
                  style={{ textWrap: 'balance' }}
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
                >
                  Personal Principles
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-300">
                Guiding ideas behind every experiment, architecture, and interface.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PORTFOLIO_PROFILE.principles.map((item) => (
                <div
                  key={item.index}
                  className="rounded-xl border border-slate-800/80 bg-[#0A0F1B]/75 p-5 backdrop-blur-sm"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-sky-400">{item.index}.</span>
                    <h3 className="font-display text-lg font-semibold text-slate-100">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollActLayer>

        {/* ACT 3 (0.415 - 0.595): Education & Skills Arsenal */}
        <ScrollActLayer progress={smoothProgress} range={[0.415, 0.46, 0.55, 0.595]} isActive={activeAct === 3}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Education */}
            <div className="lg:col-span-4">
              <p className="font-mono text-xs text-sky-400">03 · Education</p>
              <h2
                style={{ textWrap: 'balance' }}
                className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl"
              >
                {PORTFOLIO_PROFILE.education.degree}
              </h2>
              <p className="mt-1.5 text-sm font-medium text-sky-300">
                {PORTFOLIO_PROFILE.education.institution}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {PORTFOLIO_PROFILE.education.description}
              </p>

              <div className="mt-5 border-t border-slate-800/80 pt-4">
                <p className="font-mono text-xs text-slate-400">Areas of Interest</p>
                <ul className="mt-2.5 divide-y divide-slate-800/60">
                  {PORTFOLIO_PROFILE.education.interests.map((interest, idx) => (
                    <li
                      key={interest}
                      className="flex items-center justify-between py-1.5 text-sm text-slate-200"
                    >
                      <span>{interest}</span>
                      <span className="font-mono text-xs text-slate-500">0{idx + 1}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Skills & Technologies */}
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-sky-400">Capabilities</p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                    Skills &amp; Technologies
                  </h2>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {visibleSkillGroups.length} of {PORTFOLIO_PROFILE.skills.length} disciplines
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Filter skills by discipline"
                className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/80 bg-[#0A0F1B]/80 p-1.5 backdrop-blur-sm"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedDomain === 'all'}
                  onClick={() => setSelectedDomain('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedDomain === 'all'
                      ? 'bg-sky-400 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  All Domains
                </button>
                {PORTFOLIO_PROFILE.skills.map((group) => {
                  const active = selectedDomain === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedDomain(group.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-sky-400 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                      }`}
                    >
                      {group.title}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {visibleSkillGroups.map((group, idx) => (
                  <div
                    key={group.id}
                    className="rounded-xl border border-slate-800/80 bg-[#0A0F1B]/75 p-4 backdrop-blur-sm"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-slate-100">
                        {group.title}
                      </h3>
                      <span className="font-mono text-xs text-slate-500">0{idx + 1}</span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-300">
                      {group.items.map((skill, sIdx) => (
                        <span key={skill} className="inline-flex items-center gap-2">
                          <span className="text-slate-100">{skill}</span>
                          {sIdx < group.items.length - 1 && (
                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollActLayer>

        {/* ACT 4 (0.565 - 0.805): Featured Projects Continuous Cinema Gallery */}
        <ScrollActLayer progress={smoothProgress} range={[0.565, 0.605, 0.765, 0.805]} isActive={activeAct === 4}>
          <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs text-sky-400">04 · Featured Projects</p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                  Interactive Project Cinema
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0A0F1B]/85 p-1 backdrop-blur-sm">
                  {projects.map((proj, idx) => {
                    const active = idx === projectIndex;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => selectProjectWithScrollSync(idx)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-sky-400 text-slate-950 font-semibold'
                            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                        }`}
                      >
                        {proj.index}. {proj.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800/90 bg-[#080D18]/85 backdrop-blur-sm">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -28 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 items-stretch lg:grid-cols-12"
                >
                  <div className="relative min-h-[220px] overflow-hidden bg-[#06080F] lg:col-span-7 lg:min-h-[360px]">
                    <img
                      src={activeProject.image}
                      alt={activeProject.title}
                      referrerPolicy="no-referrer"
                      className="animate-cinema-drift h-full w-full object-cover opacity-90"
                    />
                    <ProjectTelemetryOverlay projectId={activeProject.id} />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06080F]/90 via-[#06080F]/15 to-transparent"
                    />

                    <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-5">
                      <span className="font-mono text-xs text-slate-300/90">
                        {activeProject.coordinates}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(true)}
                        className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-700/80 bg-[#06080F]/80 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-sm hover:border-sky-400/60 hover:text-sky-200 whitespace-nowrap"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Fullscreen View</span>
                      </button>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p className="font-mono text-xs text-sky-300">{activeProject.index} / 03</p>
                      <p className="mt-1 text-sm text-slate-200">{activeProject.focalNote}</p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between border-t border-slate-800/80 p-5 sm:p-6 lg:col-span-5 lg:border-t-0 lg:border-l">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-medium text-sky-300">{activeProject.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeProject.status}</span>
                      </div>

                      <h3 className="mt-2 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
                        {activeProject.title}
                      </h3>

                      <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
                        {activeProject.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>

                      <dl className="mt-5 divide-y divide-slate-800/70 border-y border-slate-800/70">
                        {activeProject.highlights.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-baseline justify-between gap-4 py-2.5"
                          >
                            <dt className="font-mono text-xs text-slate-400">{item.label}</dt>
                            <dd className="text-right text-xs font-medium text-slate-100 sm:text-sm">
                              {item.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="mt-5">
                      <p className="font-mono text-xs text-slate-400">Technologies</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-slate-100">
                        {activeProject.technologies.map((tech, idx) => (
                          <span key={tech} className="inline-flex items-center gap-2.5">
                            <span>{tech}</span>
                            {idx < activeProject.technologies.length - 1 && (
                              <span aria-hidden="true" className="text-slate-600">
                                /
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </ScrollActLayer>

        {/* ACT 5 (0.775 - 0.925): Journey Trajectory */}
        <ScrollActLayer progress={smoothProgress} range={[0.775, 0.815, 0.885, 0.925]} isActive={activeAct === 5}>
          <div>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs text-sky-400">05 · Trajectory</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
                  Journey
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-300">
                From academic foundations to building systems, hardware experiments, and The Technostic Group.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {PORTFOLIO_PROFILE.journey.map((step) => (
                <div
                  key={step.index}
                  className="rounded-xl border border-slate-800/80 bg-[#0A0F1B]/75 p-5 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-sky-400">{step.index}.</span>
                    <span className="font-mono text-xs text-slate-500">{step.epoch}</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-slate-100">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollActLayer>

        {/* ACT 6 (0.895 - 1.00): Contact & Finale */}
        <ScrollActLayer progress={smoothProgress} range={[0.895, 0.935, 1, 1]} isActive={activeAct === 6} isLast>
          <div>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="font-mono text-xs text-sky-400">06 · Contact</p>
                <h2
                  style={{ textWrap: 'balance' }}
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
                >
                  Open for technical discussions &amp; collaborations.
                </h2>

                <div className="mt-4 max-w-xl space-y-2.5 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  <p>{PORTFOLIO_PROFILE.contact.intro}</p>
                  <p>{PORTFOLIO_PROFILE.contact.subIntro}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.contact.email}`}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-400 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Send Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0A0F1B] px-4 py-2 text-sm font-medium text-slate-100 hover:border-slate-600 whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-sky-400" />
                        <span>Copied Email</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-slate-400" />
                        <span>Copy Address</span>
                      </>
                    )}
                  </button>
                </div>

                <dl className="mt-6 divide-y divide-slate-800/70 border-y border-slate-800/70">
                  {[
                    {
                      label: 'Email',
                      value: PORTFOLIO_PROFILE.contact.email,
                      href: `mailto:${PORTFOLIO_PROFILE.contact.email}`,
                      external: false,
                    },
                    {
                      label: 'GitHub',
                      value: 'github.com/jker24256-max',
                      href: PORTFOLIO_PROFILE.contact.github,
                      external: true,
                    },
                    {
                      label: 'LinkedIn',
                      value: 'abdul-muhaymin-nawaz',
                      href: PORTFOLIO_PROFILE.contact.linkedin,
                      external: true,
                    },
                    {
                      label: 'Website',
                      value: 'technosticsgroup.com',
                      href: PORTFOLIO_PROFILE.contact.website,
                      external: true,
                    },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="font-mono text-xs text-slate-400">{item.label}</dt>
                      <dd>
                        <a
                          href={item.href}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-100 hover:text-sky-300"
                        >
                          <span>{item.value}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                        </a>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-6">
                <form
                  onSubmit={handleComposeSubmit}
                  className="rounded-2xl border border-slate-800/80 bg-[#0A0F1B]/80 p-6 backdrop-blur-sm"
                >
                  <h3 className="font-display text-lg font-semibold text-slate-100">
                    Compose a Direct Note
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Opens your email client addressed to {PORTFOLIO_PROFILE.contact.email}.
                  </p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Alex Mercer"
                        className="mt-1 w-full rounded-lg border border-slate-800 bg-[#06080F] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-300">
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Collaboration / Technical discussion"
                        className="mt-1 w-full rounded-lg border border-slate-800 bg-[#06080F] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={3}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share an idea, project, or question..."
                        className="mt-1 w-full resize-none rounded-lg border border-slate-800 bg-[#06080F] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-slate-100 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-white"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Open in Email Client</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Closing Credits */}
            <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-slate-800/60 pt-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="font-display text-sm font-bold text-slate-100">
                  {PORTFOLIO_PROFILE.footer.brand}
                </span>
                <span className="text-xs italic text-slate-400">
                  {PORTFOLIO_PROFILE.footer.tagline}
                </span>
              </div>
              <p className="text-xs text-slate-400">{PORTFOLIO_PROFILE.footer.copyright}</p>
            </div>
          </div>
        </ScrollActLayer>

        {/* Right-Edge Minimal Scroll Timeline Scrubber */}
        <aside
          aria-label="Scroll timeline chapters"
          className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
        >
          <span ref={progressTextRef} className="font-mono text-[11px] text-slate-400">
            0%
          </span>
          <div className="flex flex-col items-end gap-2">
            {SCROLL_CHAPTERS.map((chap, idx) => {
              const isCurrent = idx === activeAct;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => onJumpToProgress(chap.progress)}
                  className="group flex items-center gap-2.5 py-0.5 text-right focus-visible:outline-none"
                >
                  <span
                    className={`font-mono text-[11px] transition-colors ${
                      isCurrent
                        ? 'text-sky-300 font-medium'
                        : 'text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-slate-200'
                    }`}
                  >
                    {chap.label}
                  </span>
                  <span
                    className={`block h-[2px] rounded-full transition-all duration-200 ${
                      isCurrent
                        ? 'w-6 bg-sky-400'
                        : 'w-2.5 bg-slate-600 group-hover:w-4 group-hover:bg-slate-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Fullscreen Project Cinema Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeProject.title} fullscreen gallery`}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#04060B]/96 p-4 backdrop-blur-xl sm:p-8"
          >
            <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-xs text-sky-400">
                  {activeProject.index} / 03 · {activeProject.category}
                </p>
                <h3 className="truncate font-display text-2xl font-bold text-slate-50">
                  {activeProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen gallery"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-[#0B101C] text-slate-100 hover:border-sky-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mx-auto my-4 flex w-full max-w-[1280px] flex-1 items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="relative aspect-video max-h-[65vh] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#06080F]"
                >
                  <img
                    src={activeProject.image}
                    alt={activeProject.title}
                    referrerPolicy="no-referrer"
                    className="animate-cinema-drift h-full w-full object-cover"
                  />
                  <ProjectTelemetryOverlay projectId={activeProject.id} />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04060B]/85 via-transparent to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    <p className="max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                      {activeProject.paragraphs.join(' ')}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => selectProjectWithScrollSync(projectIndex - 1)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0B101C] px-4 py-2 text-sm font-medium text-slate-100 hover:border-sky-400"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <span className="hidden font-mono text-xs text-slate-400 sm:inline">
                Arrow keys to switch galleries · ESC to close
              </span>
              <button
                type="button"
                onClick={() => selectProjectWithScrollSync(projectIndex + 1)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0B101C] px-4 py-2 text-sm font-medium text-slate-100 hover:border-sky-400"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
