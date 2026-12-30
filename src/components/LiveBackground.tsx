import React, { useEffect, useRef } from 'react';

export const LiveBackground: React.FC = () => {
  const blob1Ref = useRef<HTMLDivElement>(null);
  const blob2Ref = useRef<HTMLDivElement>(null);
  const blob3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx;
      targetY = ny;
    };

    const tick = (time: number) => {
      // Smooth lerp toward pointer + subtle organic drift
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;

      const t = time * 0.0004;
      const driftX1 = Math.sin(t) * 18;
      const driftY1 = Math.cos(t * 0.8) * 16;
      const driftX2 = Math.cos(t * 0.7) * 20;
      const driftY2 = Math.sin(t * 0.9) * 18;
      const driftX3 = Math.sin(t * 0.6 + 1.5) * 16;
      const driftY3 = Math.cos(t * 0.75 + 1.0) * 14;

      if (blob1Ref.current) {
        blob1Ref.current.style.transform = `translate3d(${currentX * 48 + driftX1}px, ${currentY * 42 + driftY1}px, 0)`;
      }
      if (blob2Ref.current) {
        blob2Ref.current.style.transform = `translate3d(${currentX * -58 + driftX2}px, ${currentY * -48 + driftY2}px, 0)`;
      }
      if (blob3Ref.current) {
        blob3Ref.current.style.transform = `translate3d(${currentX * 36 + driftX3}px, ${currentY * -34 + driftY3}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="live-bg-layer" aria-hidden="true">
      <div ref={blob1Ref} className="live-bg-blob live-bg-blob-1" />
      <div ref={blob2Ref} className="live-bg-blob live-bg-blob-2" />
      <div ref={blob3Ref} className="live-bg-blob live-bg-blob-3" />

      <style>{`
        .live-bg-layer {
          position: fixed;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
        }
        .live-bg-blob {
          position: absolute;
          border-radius: 50%;
          will-change: transform;
          pointer-events: none;
        }
        .live-bg-blob-1 {
          width: min(62vw, 680px);
          height: min(62vw, 680px);
          top: -12%;
          left: -10%;
          background: radial-gradient(circle at center, rgba(110, 68, 255, 0.22) 0%, rgba(110, 68, 255, 0.08) 45%, transparent 72%);
        }
        .live-bg-blob-2 {
          width: min(56vw, 620px);
          height: min(56vw, 620px);
          top: 28%;
          right: -12%;
          background: radial-gradient(circle at center, rgba(244, 174, 128, 0.24) 0%, rgba(244, 174, 128, 0.08) 48%, transparent 72%);
        }
        .live-bg-blob-3 {
          width: min(52vw, 560px);
          height: min(52vw, 560px);
          bottom: -14%;
          left: 24%;
          background: radial-gradient(circle at center, rgba(132, 189, 162, 0.22) 0%, rgba(132, 189, 162, 0.07) 48%, transparent 72%);
        }
        [data-theme="dark"] .live-bg-blob-1 {
          background: radial-gradient(circle at center, rgba(140, 101, 255, 0.22) 0%, rgba(140, 101, 255, 0.07) 48%, transparent 72%);
        }
        [data-theme="dark"] .live-bg-blob-2 {
          background: radial-gradient(circle at center, rgba(232, 148, 106, 0.16) 0%, rgba(232, 148, 106, 0.05) 48%, transparent 72%);
        }
        [data-theme="dark"] .live-bg-blob-3 {
          background: radial-gradient(circle at center, rgba(102, 178, 146, 0.16) 0%, rgba(102, 178, 146, 0.05) 48%, transparent 72%);
        }
      `}</style>
    </div>
  );
};
