import React, { useEffect, useRef } from 'react';

interface CutoutSpec {
  className: string;
  speed: number;
  baseRotate: number;
}

const CUTOUT_SPECS: CutoutSpec[] = [
  { className: 'cutout-cat', speed: 0.14, baseRotate: -8 },
  { className: 'cutout-puppy', speed: -0.12, baseRotate: 9 },
  { className: 'cutout-caricature', speed: -0.16, baseRotate: -5 },
  { className: 'cutout-bunny', speed: 0.15, baseRotate: 7 },
  { className: 'cutout-bird', speed: 0.11, baseRotate: -10 },
  { className: 'cutout-bear', speed: -0.13, baseRotate: 8 }
];

export const ArtistCutouts: React.FC = () => {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      targetScroll = window.scrollY;
    };

    const tick = () => {
      currentScroll += (targetScroll - currentScroll) * 0.1;

      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const spec = CUTOUT_SPECS[idx];
        // Oscillate gently within +/- 90px so cutouts stay framed in viewport margins
        const offset = Math.sin(currentScroll * 0.003 * (spec.speed > 0 ? 1 : -1) + idx) * 42 + currentScroll * spec.speed * 0.25;
        const clamped = Math.max(-110, Math.min(110, offset));
        const tilt = spec.baseRotate + Math.sin(currentScroll * 0.002 + idx) * 3;
        el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      });

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="artist-cutouts-layer" aria-hidden="true">
      {/* 1. Sleepy Ginger Cat Cutout */}
      <div
        ref={(el) => { itemRefs.current[0] = el; }}
        className="cutout-item cutout-cat"
      >
        <svg width="84" height="84" viewBox="0 0 90 90" fill="none">
          <circle cx="45" cy="46" r="34" fill="var(--color-surface)" stroke="var(--color-neutral-border-strong)" strokeWidth="2.2" />
          {/* Ears */}
          <path d="M25 36L22 18L37 28Z" fill="#E8A86C" stroke="var(--color-primary-ink)" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M65 36L68 18L53 28Z" fill="#E8A86C" stroke="var(--color-primary-ink)" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Head */}
          <ellipse cx="45" cy="46" rx="23" ry="19" fill="#F2B880" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          {/* Bandana */}
          <path d="M27 57C35 63 55 63 63 57L45 70Z" fill="var(--color-primary-accent)" stroke="var(--color-primary-ink)" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Closed happy eyes */}
          <path d="M33 43C35 40 38 40 40 43" stroke="var(--color-primary-ink)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M50 43C52 40 55 40 57 43" stroke="var(--color-primary-ink)" strokeWidth="1.8" strokeLinecap="round" />
          {/* Nose & smile */}
          <path d="M43 48H47L45 50.5Z" fill="var(--color-primary-ink)" />
          <path d="M41 52C43 54 45 53 45 51C45 53 47 54 49 52" stroke="var(--color-primary-ink)" strokeWidth="1.5" strokeLinecap="round" />
          {/* Whiskers */}
          <path d="M18 46L27 47M18 51L27 50M72 46L63 47M72 51L63 50" stroke="var(--color-primary-ink)" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      {/* 2. Happy Doodle Puppy Cutout */}
      <div
        ref={(el) => { itemRefs.current[1] = el; }}
        className="cutout-item cutout-puppy"
      >
        <svg width="84" height="84" viewBox="0 0 90 90" fill="none">
          <circle cx="45" cy="46" r="34" fill="var(--color-surface)" stroke="var(--color-neutral-border-strong)" strokeWidth="2.2" />
          {/* Floppy Ears */}
          <ellipse cx="22" cy="46" rx="7" ry="15" transform="rotate(14 22 46)" fill="#C97A4B" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          <ellipse cx="68" cy="46" rx="7" ry="15" transform="rotate(-14 68 46)" fill="#C97A4B" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          {/* Head */}
          <circle cx="45" cy="44" r="20" fill="#F6DFC4" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          {/* Eyes & Nose */}
          <circle cx="37" cy="41" r="2.5" fill="var(--color-primary-ink)" />
          <circle cx="53" cy="41" r="2.5" fill="var(--color-primary-ink)" />
          <ellipse cx="45" cy="47" rx="3.8" ry="2.6" fill="var(--color-primary-ink)" />
          <path d="M41 52C43 55 47 55 49 52" stroke="var(--color-primary-ink)" strokeWidth="1.6" strokeLinecap="round" />
          {/* Cheeks */}
          <circle cx="31" cy="47" r="3" fill="#E8998D" opacity="0.7" />
          <circle cx="59" cy="47" r="3" fill="#E8998D" opacity="0.7" />
          {/* Scarf */}
          <path d="M31 61C38 66 52 66 59 61L56 68H34Z" fill="#7DA88C" stroke="var(--color-primary-ink)" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>

      {/* 3. Artist Caricature Portrait Cutout */}
      <div
        ref={(el) => { itemRefs.current[2] = el; }}
        className="cutout-item cutout-caricature"
      >
        <svg width="88" height="88" viewBox="0 0 92 92" fill="none">
          <rect x="11" y="10" width="70" height="72" rx="18" fill="var(--color-surface)" stroke="var(--color-neutral-border-strong)" strokeWidth="2.2" />
          {/* Hair bun */}
          <circle cx="46" cy="21" r="9" fill="#2E2420" stroke="var(--color-primary-ink)" strokeWidth="1.6" />
          {/* Hair & Face */}
          <circle cx="46" cy="41" r="17" fill="#2E2420" />
          <circle cx="46" cy="44" r="14" fill="#F7D5BA" stroke="var(--color-primary-ink)" strokeWidth="1.6" />
          {/* Glasses */}
          <circle cx="40" cy="43" r="4.5" fill="var(--color-surface)" fillOpacity="0.45" stroke="var(--color-primary-ink)" strokeWidth="1.5" />
          <circle cx="52" cy="43" r="4.5" fill="var(--color-surface)" fillOpacity="0.45" stroke="var(--color-primary-ink)" strokeWidth="1.5" />
          <line x1="44.5" y1="43" x2="47.5" y2="43" stroke="var(--color-primary-ink)" strokeWidth="1.5" />
          {/* Smile */}
          <path d="M42 50C44 53 48 53 50 50" stroke="var(--color-primary-ink)" strokeWidth="1.5" strokeLinecap="round" />
          {/* Apron shoulders */}
          <path d="M29 74C30 63 36 58 46 58C56 58 62 63 63 74H29Z" fill="var(--color-primary-accent)" stroke="var(--color-primary-ink)" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Tiny pencil */}
          <path d="M62 56L72 44L75 47L65 59L61 60Z" fill="#E8A86C" stroke="var(--color-primary-ink)" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>

      {/* 4. Cute Bunny Caricature Cutout */}
      <div
        ref={(el) => { itemRefs.current[3] = el; }}
        className="cutout-item cutout-bunny"
      >
        <svg width="82" height="82" viewBox="0 0 90 90" fill="none">
          <circle cx="45" cy="48" r="33" fill="var(--color-surface)" stroke="var(--color-neutral-border-strong)" strokeWidth="2.2" />
          {/* Bunny Ears */}
          <ellipse cx="36" cy="24" rx="5.5" ry="14" transform="rotate(-10 36 24)" fill="#FAF2E8" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          <ellipse cx="54" cy="24" rx="5.5" ry="14" transform="rotate(10 54 24)" fill="#FAF2E8" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          <ellipse cx="36" cy="25" rx="2.5" ry="8" transform="rotate(-10 36 25)" fill="#E8998D" />
          <ellipse cx="54" cy="25" rx="2.5" ry="8" transform="rotate(10 54 25)" fill="#E8998D" />
          {/* Head */}
          <ellipse cx="45" cy="51" rx="20" ry="17" fill="#FAF2E8" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          <circle cx="38" cy="48" r="2.2" fill="var(--color-primary-ink)" />
          <circle cx="52" cy="48" r="2.2" fill="var(--color-primary-ink)" />
          <circle cx="32" cy="53" r="3.2" fill="#E8998D" opacity="0.65" />
          <circle cx="58" cy="53" r="3.2" fill="#E8998D" opacity="0.65" />
          <path d="M43 52H47L45 54.5Z" fill="#D95D39" />
          <path d="M42 56C44 58 46 58 48 56" stroke="var(--color-primary-ink)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      {/* 5. Little Birdie Doodle Cutout */}
      <div
        ref={(el) => { itemRefs.current[4] = el; }}
        className="cutout-item cutout-bird"
      >
        <svg width="76" height="76" viewBox="0 0 84 84" fill="none">
          <circle cx="42" cy="42" r="31" fill="var(--color-surface)" stroke="var(--color-neutral-border-strong)" strokeWidth="2.2" />
          {/* Body */}
          <path d="M24 47C24 33 34 25 46 25C56 25 63 32 63 42C63 54 53 60 40 60C30 60 24 55 24 47Z" fill="#7DA88C" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          {/* Wing */}
          <path d="M35 42C41 40 48 43 50 50C43 53 36 50 35 42Z" fill="#A5CBB2" stroke="var(--color-primary-ink)" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Beak & Eye */}
          <path d="M62 38L70 41L62 44Z" fill="#E8A86C" stroke="var(--color-primary-ink)" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="53" cy="36" r="2.2" fill="var(--color-primary-ink)" />
          {/* Tiny legs */}
          <path d="M39 60V66M47 60V66" stroke="var(--color-primary-ink)" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>

      {/* 6. Smiling Bear Doodle Cutout */}
      <div
        ref={(el) => { itemRefs.current[5] = el; }}
        className="cutout-item cutout-bear"
      >
        <svg width="80" height="80" viewBox="0 0 88 88" fill="none">
          <circle cx="44" cy="44" r="32" fill="var(--color-surface)" stroke="var(--color-neutral-border-strong)" strokeWidth="2.2" />
          <circle cx="28" cy="29" r="7" fill="#C98A5B" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          <circle cx="60" cy="29" r="7" fill="#C98A5B" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          <circle cx="44" cy="46" r="20" fill="#D99B6C" stroke="var(--color-primary-ink)" strokeWidth="1.8" />
          <ellipse cx="44" cy="51" rx="8" ry="6.5" fill="#F6DFC4" stroke="var(--color-primary-ink)" strokeWidth="1.4" />
          <circle cx="36" cy="42" r="2.2" fill="var(--color-primary-ink)" />
          <circle cx="52" cy="42" r="2.2" fill="var(--color-primary-ink)" />
          <ellipse cx="44" cy="49" rx="3" ry="2" fill="var(--color-primary-ink)" />
          <path d="M40 53C42 55 46 55 48 53" stroke="var(--color-primary-ink)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>

      <style>{`
        .artist-cutouts-layer {
          position: fixed;
          inset: 0;
          z-index: 1;
          pointer-events: none;
          overflow: hidden;
        }
        .cutout-item {
          position: absolute;
          will-change: transform;
          opacity: 0.94;
        }
        .cutout-cat {
          top: 92px;
          left: 16px;
        }
        .cutout-puppy {
          top: 102px;
          right: 16px;
        }
        .cutout-caricature {
          top: 44%;
          left: 16px;
        }
        .cutout-bunny {
          top: 46%;
          right: 16px;
        }
        .cutout-bird {
          bottom: 64px;
          left: 20px;
        }
        .cutout-bear {
          bottom: 54px;
          right: 20px;
        }
        @media (max-width: 1380px) {
          .artist-cutouts-layer {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};
