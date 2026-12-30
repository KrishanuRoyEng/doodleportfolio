import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Cancel01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  FilterIcon,
  Image01Icon
} from 'hugeicons-react';
import type { GalleryItem, GalleryManifest } from '../types';

interface GallerySectionProps {
  manifest: GalleryManifest;
}

const INITIAL_VISIBLE_COUNT = 12;

export const GallerySection: React.FC<GallerySectionProps> = ({ manifest }) => {
  const { items, sections } = manifest;
  const hasMultipleSections = sections.length > 1;

  const [activeSection, setActiveSection] = useState<string>('All');
  const [showAll, setShowAll] = useState<boolean>(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (!hasMultipleSections || activeSection === 'All') {
      return items;
    }
    return items.filter((item) => item.section === activeSection);
  }, [items, activeSection, hasMultipleSections]);

  const visibleItems = useMemo(() => {
    if (showAll || filteredItems.length <= INITIAL_VISIBLE_COUNT) {
      return filteredItems;
    }
    return filteredItems.slice(0, INITIAL_VISIBLE_COUNT);
  }, [filteredItems, showAll]);

  const activeItem: GalleryItem | null =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return (prev - 1 + filteredItems.length) % filteredItems.length;
    });
  }, [filteredItems.length]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredItems.length === 0) return null;
      return (prev + 1) % filteredItems.length;
    });
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, handlePrev, handleNext]);

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    setShowAll(false);
    setLightboxIndex(null);
  };

  return (
    <section id="gallery" className="gallery-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-label">Studio Archive</span>
            <h2 className="section-title">Gallery</h2>
            <p className="section-desc">
              Recent sketchbook pages, finished doodles, and studio snapshots synced directly from the creator&apos;s archive.
            </p>
          </div>

          <div className="gallery-header-right">
            <svg
              className="gallery-cutout-scribble"
              width="54"
              height="24"
              viewBox="0 0 54 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 16C9 6 15 6 20 14C25 22 31 6 37 12C42 17 46 8 51 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <div className="works-count-badge font-mono">
              {filteredItems.length} {filteredItems.length === 1 ? 'photo' : 'photos'}
            </div>
          </div>
        </div>

        {hasMultipleSections && (
          <div className="filter-bar">
            <div className="filter-bar-label">
              <FilterIcon size={14} />
              <span>Section:</span>
            </div>

            <div className="filter-buttons-list">
              {['All', ...sections].map((sec) => {
                const isActive = activeSection === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    className={`filter-btn ${isActive ? 'filter-btn-active' : ''}`}
                    onClick={() => handleSectionChange(sec)}
                    aria-pressed={isActive}
                  >
                    <span>{sec}</span>
                    {isActive && <span className="active-dot" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="gallery-empty-state">
            <Image01Icon size={24} />
            <p>No photos in this gallery section yet.</p>
          </div>
        ) : (
          <>
            <div className="gallery-masonry">
              {visibleItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className="gallery-tile"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View ${item.title}`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title || `${item.section} artwork`}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    className="gallery-tile-img"
                  />
                  {(item.title || hasMultipleSections) && (
                    <div className="gallery-tile-footer">
                      {item.title && <span className="gallery-tile-title">{item.title}</span>}
                      {hasMultipleSections && (
                        <span className="gallery-tile-badge font-mono">{item.section}</span>
                      )}
                    </div>
                  )}
                </button>
              ))}
            </div>

            {filteredItems.length > INITIAL_VISIBLE_COUNT && (
              <div className="gallery-actions-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAll((prev) => !prev)}
                >
                  {showAll
                    ? 'Show fewer photos'
                    : `Show all ${filteredItems.length} photos`}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {activeItem && lightboxIndex !== null && (
        <div
          className="modal-overlay"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <div
            className="modal-dialog gallery-lightbox"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gallery-lightbox-bar">
              <div className="gallery-lightbox-meta">
                {activeItem.title && (
                  <span className="gallery-lightbox-title">{activeItem.title}</span>
                )}
                {hasMultipleSections && (
                  <span className="gallery-lightbox-section font-mono">
                    {activeItem.section}
                  </span>
                )}
                <span className="gallery-lightbox-counter font-mono">
                  {lightboxIndex + 1} / {filteredItems.length}
                </span>
              </div>

              <button
                type="button"
                className="btn-icon"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
              >
                <Cancel01Icon size={16} />
              </button>
            </div>

            <div className="gallery-lightbox-stage">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="gallery-lightbox-img"
              />
            </div>

            {filteredItems.length > 1 && (
              <div className="gallery-lightbox-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handlePrev}
                >
                  <ArrowLeft01Icon size={14} />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleNext}
                >
                  <span>Next</span>
                  <ArrowRight01Icon size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .gallery-section {
          padding: 56px 0;
          background-color: rgba(255, 255, 255, 0.35);
          border-bottom: 1px solid var(--color-neutral-border);
        }
        [data-theme="dark"] .gallery-section {
          background-color: rgba(32, 26, 23, 0.35);
        }
        .gallery-header-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .gallery-cutout-scribble {
          color: var(--color-primary-accent);
          opacity: 0.55;
        }
        .section-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 24px;
        }
        .works-count-badge {
          font-size: 12px;
          padding: 6px 12px;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-full);
          color: var(--color-muted-ink);
          white-space: nowrap;
        }
        .filter-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background-color: var(--color-canvas);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
          margin-bottom: 32px;
          flex-wrap: wrap;
        }
        .filter-bar-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          color: var(--color-muted-ink);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .filter-buttons-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .filter-btn {
          height: 32px;
          padding: 0 14px;
          border-radius: var(--radius-full);
          font-size: 12px;
          font-weight: 600;
          background-color: var(--color-secondary-container);
          color: var(--color-primary-ink);
          border: 1px solid var(--color-neutral-border);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: background-color 0.12s ease, color 0.12s ease;
        }
        .filter-btn:hover {
          background-color: var(--color-secondary-container-hover);
        }
        .filter-btn-active {
          background-color: var(--color-primary-accent);
          color: #FFFFFF;
          border-color: var(--color-primary-accent);
        }
        .filter-btn-active:hover {
          background-color: var(--color-primary-accent-hover);
        }
        .active-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #FFFFFF;
        }
        .gallery-masonry {
          column-count: 4;
          column-gap: 16px;
        }
        .gallery-tile {
          display: block;
          width: 100%;
          break-inside: avoid;
          margin-bottom: 16px;
          position: relative;
          border-radius: var(--radius-md);
          overflow: hidden;
          border: 1px solid var(--color-neutral-border);
          background-color: var(--color-secondary-container);
          cursor: pointer;
          transition: border-color 0.12s ease;
        }
        .gallery-tile:hover {
          border-color: var(--color-primary-accent);
        }
        .gallery-tile-img {
          display: block;
          width: 100%;
          height: auto;
        }
        .gallery-tile-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 10px;
          background-color: var(--color-surface);
          border-top: 1px solid var(--color-neutral-border);
          text-align: left;
        }
        .gallery-tile-title {
          font-size: 12px;
          font-weight: 600;
          color: var(--color-primary-ink);
          line-height: 1.3;
        }
        .gallery-tile-badge {
          font-size: 10px;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: var(--radius-full);
          background-color: var(--color-secondary-container);
          color: var(--color-primary-accent);
          border: 1px solid var(--color-neutral-border);
          white-space: nowrap;
        }
        .gallery-lightbox-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--color-primary-ink);
        }
        .gallery-actions-row {
          margin-top: 24px;
          display: flex;
          justify-content: center;
        }
        .gallery-empty-state {
          padding: 48px 20px;
          border: 1px dashed var(--color-neutral-border-strong);
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          color: var(--color-muted-ink);
          background-color: var(--color-canvas);
        }
        .gallery-lightbox {
          max-width: 920px;
          padding: 16px;
          gap: 12px;
        }
        .gallery-lightbox-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .gallery-lightbox-meta {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .gallery-lightbox-section {
          font-size: 11px;
          font-weight: 600;
          padding: 3px 10px;
          border-radius: var(--radius-full);
          background-color: var(--color-secondary-container);
          color: var(--color-primary-accent);
          border: 1px solid var(--color-neutral-border);
        }
        .gallery-lightbox-counter {
          font-size: 12px;
          color: var(--color-muted-ink);
        }
        .gallery-lightbox-stage {
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--color-canvas);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
          padding: 12px;
          max-height: 70vh;
          overflow: hidden;
        }
        .gallery-lightbox-img {
          max-width: 100%;
          max-height: calc(70vh - 24px);
          width: auto;
          height: auto;
          object-fit: contain;
          border-radius: var(--radius-sm);
        }
        .gallery-lightbox-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        @media (max-width: 1024px) {
          .gallery-masonry {
            column-count: 3;
          }
        }
        @media (max-width: 720px) {
          .section-header-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          .gallery-cutout-scribble {
            display: none;
          }
          .gallery-masonry {
            column-count: 2;
            column-gap: 12px;
          }
          .gallery-tile {
            margin-bottom: 12px;
          }
        }
        @media (max-width: 460px) {
          .gallery-masonry {
            column-count: 1;
          }
        }
      `}</style>
    </section>
  );
};
