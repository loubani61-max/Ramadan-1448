import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  swayPhase: number;
  swaySpeed: number;
  opacity: number;
  warm: boolean;
}

export function RisingParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let animId = 0;
    let particles: Particle[] = [];

    const createParticle = (randomY: boolean): Particle => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 40,
      radius: 0.7 + Math.random() * 1.45,
      speedY: 0.14 + Math.random() * 0.28, // slow, gentle upward float
      driftX: (Math.random() - 0.5) * 0.12,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.004 + Math.random() * 0.008,
      opacity: 0.16 + Math.random() * 0.34,
      warm: Math.random() > 0.78, // tiny hint of warm grey/champagne dust like screenshots
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(72, Math.max(32, Math.floor((width * height) / 22000)));
      particles = Array.from({ length: targetCount }, () => createParticle(true));
    };

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (animate) {
          p.y -= p.speedY;
          p.swayPhase += p.swaySpeed;
          p.x += Math.sin(p.swayPhase) * 0.14 + p.driftX;

          if (p.y < -16) {
            const next = createParticle(false);
            p.x = next.x;
            p.y = next.y;
            p.radius = next.radius;
            p.speedY = next.speedY;
            p.opacity = next.opacity;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const edgeFade =
          p.y < 90
            ? Math.max(0, p.y / 90)
            : p.y > height - 90
              ? Math.max(0, (height - p.y) / 90)
              : 1;
        const alpha = p.opacity * edgeFade;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(214, 198, 186, ${alpha.toFixed(3)})`
          : `rgba(182, 180, 178, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    resize();
    if (prefersReduced) {
      drawFrame(false);
    } else {
      const loop = () => {
        drawFrame(true);
        animId = window.requestAnimationFrame(loop);
      };
      animId = window.requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (animId) window.cancelAnimationFrame(animId);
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
