import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll, useSpring } from 'motion/react';
import { ambientSynth } from './audio/ambientSynth';
import { AudioControlBar } from './components/AudioControlBar';
import { Navbar, SCROLL_CHAPTERS } from './components/Navbar';
import { ScrollJourneyStage } from './components/ScrollJourneyStage';
import { StarfieldCanvas } from './components/StarfieldCanvas';

function getActFromProgress(p: number): number {
  if (p < 0.125) return 0;
  if (p < 0.275) return 1;
  if (p < 0.425) return 2;
  if (p < 0.575) return 3;
  if (p < 0.785) return 4;
  if (p < 0.905) return 5;
  return 6;
}

export default function App() {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const [warpSignal, setWarpSignal] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [activeAct, setActiveAct] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 28,
    mass: 0.55,
    restDelta: 0.0002,
  });

  useEffect(() => {
    const unsub = smoothProgress.on('change', (val) => {
      const nextAct = getActFromProgress(val);
      setActiveAct((prev) => (prev === nextAct ? prev : nextAct));
    });
    return () => unsub();
  }, [smoothProgress]);

  // Immediately start Interstellar Main Theme on load; if browser autoplay policy holds AudioContext,
  // automatically resume on the very first trusted user gesture with zero enable/disable UI toggle.
  useEffect(() => {
    let fullyUnlocked = false;

    const tryStartAudio = async () => {
      if (fullyUnlocked) return;
      const running = await ambientSynth.play();
      if (running) {
        setIsPlaying(true);
        if (ambientSynth.isVisualizerConnected()) {
          fullyUnlocked = true;
          removeListeners();
        }
      }
    };

    const removeListeners = () => {
      window.removeEventListener('pointerdown', tryStartAudio);
      window.removeEventListener('click', tryStartAudio);
      window.removeEventListener('touchstart', tryStartAudio);
      window.removeEventListener('keydown', tryStartAudio);
    };

    void tryStartAudio();

    window.addEventListener('pointerdown', tryStartAudio, { passive: true });
    window.addEventListener('click', tryStartAudio, { passive: true });
    window.addEventListener('touchstart', tryStartAudio, { passive: true });
    window.addEventListener('keydown', tryStartAudio, { passive: true });

    return () => {
      removeListeners();
    };
  }, []);

  const handleJumpToProgress = useCallback((progress: number) => {
    setWarpSignal((n) => n + 1);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.max(0, Math.min(maxScroll, progress * maxScroll)),
      behavior: 'smooth',
    });
  }, []);

  const handleVolumeChange = useCallback(async (nextVolume: number) => {
    setVolume(nextVolume);
    ambientSynth.setVolume(nextVolume);
    const running = await ambientSynth.play();
    if (running) {
      setIsPlaying(true);
    }
  }, []);

  const activeChapterId = SCROLL_CHAPTERS[activeAct]?.id ?? 'intro';

  return (
    <div className="relative min-h-screen bg-[#06080F] text-slate-100">
      <StarfieldCanvas warpSignal={warpSignal} scrollProgress={smoothProgress} />

      <Navbar activeChapterId={activeChapterId} onJumpToProgress={handleJumpToProgress} />

      <main>
        <ScrollJourneyStage
          runwayRef={runwayRef}
          smoothProgress={smoothProgress}
          activeAct={activeAct}
          onJumpToProgress={handleJumpToProgress}
        />
      </main>

      <AudioControlBar
        isPlaying={isPlaying}
        volume={volume}
        onVolumeChange={handleVolumeChange}
      />
    </div>
  );
}
