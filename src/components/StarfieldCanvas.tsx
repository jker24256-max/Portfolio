import { useEffect, useRef } from 'react';
import type { MotionValue } from 'motion/react';

interface Star {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  size: number;
  hue: 'ice' | 'white' | 'amber';
  alpha: number;
}

interface StarfieldCanvasProps {
  warpSignal: number;
  scrollProgress: MotionValue<number>;
}

export function StarfieldCanvas({ warpSignal, scrollProgress }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const warpBoostRef = useRef(0);
  const progressRef = useRef(0);

  useEffect(() => {
    if (warpSignal > 0) {
      warpBoostRef.current = 1.0;
    }
  }, [warpSignal]);

  useEffect(() => {
    const unsubscribe = scrollProgress.on('change', (latest) => {
      progressRef.current = latest;
    });
    return () => unsubscribe();
  }, [scrollProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const STAR_COUNT = prefersReducedMotion ? 260 : 620;
    const DEPTH = 1400;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const makeStar = (randomZ: boolean): Star => {
      const r = Math.random();
      const hue: Star['hue'] = r > 0.82 ? 'ice' : r > 0.96 ? 'amber' : 'white';
      const z = randomZ ? Math.random() * DEPTH : DEPTH;
      return {
        x: (Math.random() - 0.5) * width * 2.3,
        y: (Math.random() - 0.5) * height * 2.3,
        z,
        prevZ: z,
        size: 0.7 + Math.random() * 1.65,
        hue,
        alpha: 0.45 + Math.random() * 0.55,
      };
    };

    const stars: Star[] = Array.from({ length: STAR_COUNT }, () => makeStar(true));

    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / width - 0.5) * 2;
      targetMouseY = (e.clientY / height - 0.5) * 2;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY);
      lastScrollY = currentY;
      scrollVelocity = Math.min(scrollVelocity + delta * 0.055, 26);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;

    const renderFrame = () => {
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;
      scrollVelocity *= 0.91;
      warpBoostRef.current *= 0.94;

      const baseSpeed = prefersReducedMotion ? 0 : 1.75;
      const speed = baseSpeed + scrollVelocity * 1.45 + warpBoostRef.current * 28;
      const p = progressRef.current;

      ctx.fillStyle =
        warpBoostRef.current > 0.12 || scrollVelocity > 5
          ? 'rgba(6, 8, 15, 0.44)'
          : 'rgba(6, 8, 15, 0.84)';
      ctx.fillRect(0, 0, width, height);

      // Gentle cosmic camera arc driven continuously by scrollProgress + pointer parallax
      const arcX = Math.sin(p * Math.PI * 2) * 75;
      const arcY = Math.cos(p * Math.PI * 1.5) * 45;
      const centerX = width * 0.5 - mouseX * 95 + arcX;
      const centerY = height * 0.5 - mouseY * 70 + arcY;

      // Subtle shifting deep-space nebula atmosphere
      const nebulaGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        24,
        centerX,
        centerY,
        Math.max(width, height) * 0.68,
      );
      nebulaGrad.addColorStop(0, `rgba(56, 189, 248, ${0.05 + p * 0.035})`);
      nebulaGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.045)');
      nebulaGrad.addColorStop(1, 'rgba(6, 8, 15, 0)');
      ctx.fillStyle = nebulaGrad;
      ctx.fillRect(0, 0, width, height);

      const fov = 420;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.prevZ = s.z;
        s.z -= speed;

        if (s.z <= 2) {
          stars[i] = makeStar(false);
          continue;
        }

        const sx = (s.x / s.z) * fov + centerX;
        const sy = (s.y / s.z) * fov + centerY;
        const px = (s.x / s.prevZ) * fov + centerX;
        const py = (s.y / s.prevZ) * fov + centerY;

        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) {
          continue;
        }

        const depthFactor = 1 - s.z / DEPTH;
        const radius = Math.max(0.45, s.size * depthFactor * 1.5);
        const alpha = Math.min(1, s.alpha * (0.22 + depthFactor * 0.95));

        const strokeColor =
          s.hue === 'ice'
            ? `rgba(125, 211, 252, ${alpha})`
            : s.hue === 'amber'
              ? `rgba(253, 230, 138, ${alpha * 0.9})`
              : `rgba(241, 245, 249, ${alpha})`;

        if (speed > 3.2 && !prefersReducedMotion) {
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = radius;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = strokeColor;
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
