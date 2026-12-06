import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion } from 'motion/react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';

interface CosmicPortraitProps {
  compact?: boolean;
  label?: string;
}

interface TwinkleStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  layer: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export function CosmicPortrait({
  compact = false,
  label = 'Founder & CTO · The Technostic Group',
}: CosmicPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 480;
    let height = 480;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const stars: TwinkleStar[] = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.55 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.018 + Math.random() * 0.032,
      layer: 0.4 + Math.random() * 0.85,
    }));

    const shootingStars: ShootingStar[] = [];
    let frameCount = 0;
    let rafId = 0;

    const draw = () => {
      frameCount += 1;
      ctx.clearRect(0, 0, width, height);

      // Twinkling starlight & subtle cosmic stardust drift
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed;
        if (!prefersReducedMotion) {
          s.y -= 0.00042 * s.layer;
          if (s.y < -0.02) s.y = 1.02;
        }
        const px = s.x * width;
        const py = s.y * height;
        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(s.phase));

        ctx.fillStyle =
          i % 4 === 0
            ? `rgba(125, 211, 252, ${twinkle * 0.88})`
            : `rgba(248, 250, 252, ${twinkle * 0.82})`;

        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.75 && twinkle > 0.78) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${twinkle * 0.5})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(px - 5, py);
          ctx.lineTo(px + 5, py);
          ctx.moveTo(px, py - 5);
          ctx.lineTo(px, py + 5);
          ctx.stroke();
        }
      }

      // Occasional shooting star across space sky
      if (!prefersReducedMotion && frameCount % 140 === 0 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width * 0.65,
          y: Math.random() * height * 0.32,
          vx: 5.5 + Math.random() * 3.5,
          vy: 2.2 + Math.random() * 1.8,
          life: 0,
          maxLife: 34,
        });
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        const alpha = Math.sin((st.life / st.maxLife) * Math.PI);
        const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 8, st.y - st.vy * 8);
        grad.addColorStop(0, `rgba(224, 242, 254, ${alpha * 0.92})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
        ctx.stroke();

        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1);
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 16, y: ny * 12 });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`relative overflow-hidden rounded-2xl border border-slate-800/80 bg-[#050811] ${
        compact ? 'aspect-[4/4.3] w-full max-w-[380px]' : 'aspect-[4/4.4] w-full max-w-[470px]'
      }`}
    >
      {/* Layer 1: Deep Space Sky Parallax Drift Backdrop */}
      <img
        src={PORTFOLIO_PROFILE.heroImage}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="animate-cinema-drift pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35"
      />

      {/* Layer 2: Rotating Celestial Orbital Rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="animate-orbital-slow pointer-events-none absolute inset-0 h-full w-full opacity-30"
      >
        <circle
          cx="200"
          cy="190"
          r="158"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="0.7"
          strokeDasharray="3 6"
        />
        <circle cx="200" cy="190" r="126" fill="none" stroke="#94a3b8" strokeWidth="0.5" />
      </svg>

      {/* Layer 3: Animated Constellation Portrait Seamlessly Blended into Space */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0"
      >
        <div
          style={{
            transform: `translate3d(${-tilt.x}px, ${-tilt.y}px, 0) scale(1.24)`,
            transformOrigin: '46% 36%',
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="h-full w-full"
        >
          {!imgError ? (
            <img
              src={PORTFOLIO_PROFILE.portraitImage}
              alt="Abdul Muhaymin Nawaz celestial constellation portrait"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={{
                maskImage:
                  'radial-gradient(ellipse 56% 47% at 45% 42%, #000 54%, rgba(0,0,0,0.5) 78%, transparent 97%), linear-gradient(to bottom, #000 0%, #000 66%, rgba(0,0,0,0.22) 79%, transparent 86%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 56% 47% at 45% 42%, #000 54%, rgba(0,0,0,0.5) 78%, transparent 97%), linear-gradient(to bottom, #000 0%, #000 66%, rgba(0,0,0,0.22) 79%, transparent 86%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
              }}
              className="h-full w-full object-cover object-[42%_24%] mix-blend-screen"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-900/80">
              <span className="font-display text-xl text-slate-200">
                {PORTFOLIO_PROFILE.handle}
              </span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Layer 4: Live Canvas Twinkling Stars, Shooting Stars & Stardust */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Contrast Scrim & Coordinate Caption */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050811] via-[#050811]/70 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-5 pb-4">
        <div>
          <p className="font-mono text-[11px] text-sky-300/90">{PORTFOLIO_PROFILE.handle}</p>
          <p className="mt-0.5 text-xs font-medium text-slate-200">{label}</p>
        </div>
        <span className="font-mono text-[11px] text-slate-400">RA 22h 57m</span>
      </div>
    </div>
  );
}
