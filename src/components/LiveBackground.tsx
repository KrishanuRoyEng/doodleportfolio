import React, { useEffect, useRef } from 'react';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  r: number;
  fall: number;
  spriteIndex: number;
}

const LIGHT_HEX = ['#D95D39', '#E8A86C', '#7DA88C', '#D48C94'];
const DARK_HEX = ['#EE7B54', '#DA9E60', '#6CA686', '#C67E8A'];

const MAX_BASE_PARTICLES = 110;
const STRENGTH = 0.55;

export const LiveBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const buildSprites = (colors: string[]) =>
      colors.map((col) => {
        const s = document.createElement('canvas');
        s.width = s.height = 64;
        const g = s.getContext('2d');
        if (g) {
          const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
          r.addColorStop(0, col);
          r.addColorStop(1, `${col}00`);
          g.fillStyle = r;
          g.fillRect(0, 0, 64, 64);
        }
        return s;
      });

    const lightSprites = buildSprites(LIGHT_HEX);
    const darkSprites = buildSprites(DARK_HEX);

    let W = window.innerWidth;
    let H = window.innerHeight;
    let particles: DustParticle[] = [];
    let lastPointer: { x: number; y: number } | null = null;
    let rafId = 0;

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);

    const makeParticle = (
      px = rnd(0, W),
      py = rnd(0, H),
      vx = 0,
      vy = 0,
      life = Infinity
    ): DustParticle => ({
      x: px,
      y: py,
      vx,
      vy,
      life,
      r: rnd(6, 36),
      fall: rnd(0.12, 0.45),
      spriteIndex: (Math.random() * LIGHT_HEX.length) | 0
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from(
        { length: Math.min(MAX_BASE_PARTICLES, Math.max(28, (W / 8) | 0)) },
        () => makeParticle()
      );
    };

    resize();

    const handlePointerMove = (e: PointerEvent) => {
      const p = { x: e.clientX, y: e.clientY };
      if (lastPointer) {
        const dx = p.x - lastPointer.x;
        const dy = p.y - lastPointer.y;
        for (const d of particles) {
          const f = 1 - Math.hypot(d.x - p.x, d.y - p.y) / 170;
          if (f > 0) {
            d.vx += dx * f * 0.08;
            d.vy += dy * f * 0.08;
          }
        }
        if (particles.length < MAX_BASE_PARTICLES + 120 && Math.hypot(dx, dy) > 3) {
          particles.push(
            makeParticle(
              p.x + rnd(-14, 14),
              p.y + rnd(-14, 14),
              dx * 0.06,
              dy * 0.06,
              260
            )
          );
        }
      }
      lastPointer = p;
    };

    const clearPointer = () => {
      lastPointer = null;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', clearPointer);
    document.documentElement.addEventListener('pointerup', clearPointer);
    document.documentElement.addEventListener('pointercancel', clearPointer);

    const frame = (t = 0) => {
      if (!document.hidden) {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const sprites = isDark ? darkSprites : lightSprites;

        ctx.clearRect(0, 0, W, H);
        particles = particles.filter((d) => d.life-- > 0);

        for (const d of particles) {
          d.vx = d.vx * 0.96 + Math.sin(d.y * 0.012 + t * 0.0005) * 0.014;
          d.vy *= 0.96;
          d.x += d.vx;
          d.y += d.vy + d.fall;

          if (d.y > H + 40) {
            d.y = -40;
            d.x = rnd(0, W);
          }
          d.x = (d.x + W) % W;

          ctx.globalAlpha = STRENGTH * Math.min(1, d.life / 90);
          const sprite = sprites[d.spriteIndex];
          ctx.drawImage(sprite, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
        }
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', clearPointer);
      document.documentElement.removeEventListener('pointerup', clearPointer);
      document.documentElement.removeEventListener('pointercancel', clearPointer);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="dust"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />
  );
};
