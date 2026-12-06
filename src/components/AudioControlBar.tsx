import { useEffect, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import { ambientSynth, SOUNDTRACK_META } from '../audio/ambientSynth';

interface AudioControlBarProps {
  isPlaying: boolean;
  volume: number;
  onVolumeChange: (nextVolume: number) => void;
}

export function AudioControlBar({
  isPlaying,
  volume,
  onVolumeChange,
}: AudioControlBarProps) {
  const barsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const freqBuffer = new Uint8Array(new ArrayBuffer(32));

    const updateBars = () => {
      const container = barsRef.current;
      if (container) {
        const hasSignal = ambientSynth.getFrequencyData(freqBuffer);
        const children = container.children;
        for (let i = 0; i < children.length; i++) {
          const el = children[i] as HTMLElement;
          if (hasSignal && isPlaying) {
            const val = freqBuffer[i * 2] || 0;
            const scale = Math.max(0.2, Math.min(1, val / 170));
            el.style.transform = `scaleY(${scale.toFixed(3)})`;
          } else {
            const phase = Math.sin(performance.now() * 0.003 + i * 0.6) * 0.14 + 0.34;
            el.style.transform = `scaleY(${phase.toFixed(3)})`;
          }
        }
      }
      rafId = window.requestAnimationFrame(updateBars);
    };

    rafId = window.requestAnimationFrame(updateBars);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying]);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/70 bg-[#070B14]/85 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left: Live Spectrum Visualizer + Exclusive Soundtrack Title */}
        <div className="flex min-w-0 items-center gap-3">
          <div
            ref={barsRef}
            aria-hidden="true"
            className="flex h-5 items-end gap-[2px] shrink-0"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <span
                key={idx}
                style={{ transform: 'scaleY(0.25)', transformOrigin: 'bottom' }}
                className="h-full w-[2.5px] rounded-full bg-sky-400"
              />
            ))}
          </div>

          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="truncate font-medium text-slate-100">
              {SOUNDTRACK_META.title}
            </span>
            <span className="hidden text-slate-500 sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden truncate text-slate-400 sm:inline">
              {SOUNDTRACK_META.artist}
            </span>
          </div>
        </div>

        {/* Right: Continuous Volume Control (5%–100%, zero enable/disable toggle) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Volume2 className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
          <input
            type="range"
            min={5}
            max={100}
            value={Math.max(5, Math.round(volume * 100))}
            aria-label="Soundtrack volume"
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            className="cosmos-slider w-20 sm:w-28"
          />
          <span className="hidden sm:inline-block w-9 text-right font-mono text-xs text-slate-400">
            {Math.max(5, Math.round(volume * 100))}%
          </span>
        </div>
      </div>
    </div>
  );
}
