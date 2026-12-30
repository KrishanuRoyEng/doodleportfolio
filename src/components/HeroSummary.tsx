import React from 'react';
import { 
  ArrowRight01Icon, 
  GridTableIcon, 
  CheckmarkBadge01Icon,
  Clock01Icon,
  InstagramIcon
} from 'hugeicons-react';

interface HeroSummaryProps {
  avatarUrl?: string;
  onNavigateTo: (sectionId: string) => void;
}

export const HeroSummary: React.FC<HeroSummaryProps> = ({
  avatarUrl = '/artworks/akansha_avatar.jpg',
  onNavigateTo
}) => {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid">
          <div className="hero-content">
            <div className="badge-row">
              <span className="badge">
                <CheckmarkBadge01Icon size={14} />
                <span>Traditional &amp; Physical Doodle Artist</span>
              </span>
              <span className="badge">
                <Clock01Icon size={14} />
                <span>Hand-drawn &amp; delivered in 15–17 days</span>
              </span>
            </div>

            <h1 className="hero-heading">
              Akansha and Doodles
            </h1>

            <p className="hero-summary-text">
              Custom hand-drawn physical doodles for couples, families, friends, birthdays, anniversaries, and recreated memories. Every order includes both the original physical copy and a digital picture.
            </p>

            <div className="hero-actions">
              <button 
                type="button" 
                className="btn btn-primary btn-lg"
                onClick={() => onNavigateTo('commission')}
              >
                <span>Configure commission</span>
                <ArrowRight01Icon size={16} />
              </button>

              <button 
                type="button" 
                className="btn btn-secondary btn-lg"
                onClick={() => onNavigateTo('gallery')}
              >
                <GridTableIcon size={16} />
                <span>Browse gallery</span>
              </button>

              <a 
                href="https://www.instagram.com/akansha.and.doodles"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-white btn-lg"
              >
                <InstagramIcon size={16} />
                <span>Instagram studio</span>
              </a>
            </div>

            <div className="hero-metrics-strip">
              <div className="metric-cell">
                <div className="metric-val font-mono">₹99</div>
                <div className="metric-label">Starting 1-person simple doodle</div>
              </div>
              <div className="metric-divider"></div>
              <div className="metric-cell">
                <div className="metric-val font-mono">Up to 10</div>
                <div className="metric-label">People in a single frame</div>
              </div>
              <div className="metric-divider"></div>
              <div className="metric-cell">
                <div className="metric-val font-mono">A6 / A3</div>
                <div className="metric-label">Single A6 or up to 4 on A3 sheet</div>
              </div>
              <div className="metric-divider"></div>
              <div className="metric-cell">
                <div className="metric-val font-mono">15–17 Days</div>
                <div className="metric-label">Estimated order completion</div>
              </div>
            </div>
          </div>

          <div className="hero-card-preview">
            <div className="artist-profile-card">
              <div className="artist-tape-cutout" aria-hidden="true" />
              <svg
                className="artist-doodle-cutout"
                width="44"
                height="44"
                viewBox="0 0 44 44"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M22 4L25.8 16.2L38 20L25.8 23.8L22 36L18.2 23.8L6 20L18.2 16.2L22 4Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="3 3"
                />
              </svg>
              <div className="profile-card-header">
                <div className="profile-image-frame">
                  <img 
                    src={avatarUrl} 
                    alt="Akansha Traditional Illustrator" 
                    className="profile-image"
                  />
                </div>
                <div className="profile-info">
                  <div className="profile-name">Akansha</div>
                  <div className="profile-role">Physical Doodle Artist &amp; Painter</div>
                  <div className="profile-status-pill">
                    <span className="status-dot"></span>
                    <span>Accepting physical commissions</span>
                  </div>
                </div>
              </div>

              <div className="commission-tags-strip">
                <div className="palette-label">Custom Doodle Commissions</div>
                <div className="commission-tags-list">
                  <span className="commission-cutout-tag">Couple doodles</span>
                  <span className="commission-cutout-tag">Family &amp; friends</span>
                  <span className="commission-cutout-tag">Birthdays &amp; anniversaries</span>
                  <span className="commission-cutout-tag">Recreated memories</span>
                  <span className="commission-cutout-tag">Individual portraits</span>
                </div>
              </div>

              <div className="featured-spec-box">
                <div className="spec-title font-mono">What You Receive</div>
                <div className="spec-text">
                  An original physical, hand-drawn copy of your doodle shipped in protective packaging, plus a digital picture of the completed illustration.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hero-section {
          padding: 48px 0 40px;
          background-color: transparent;
          border-bottom: 1px solid var(--color-neutral-border);
        }
        .hero-grid {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 40px;
          align-items: start;
        }
        .hero-content {
          display: flex;
          flex-direction: column;
        }
        .badge-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 16px;
        }
        .hero-heading {
          font-size: 38px;
          font-weight: 700;
          color: var(--color-primary-ink);
          letter-spacing: -0.03em;
          line-height: 1.15;
          margin-bottom: 14px;
        }
        .hero-summary-text {
          font-size: 16px;
          line-height: 1.6;
          color: var(--color-muted-ink);
          max-width: 620px;
          margin-bottom: 24px;
        }
        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 32px;
        }
        .hero-metrics-strip {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 16px 20px;
          border-radius: var(--radius-lg);
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
        }
        .metric-cell {
          flex: 1;
        }
        .metric-val {
          font-size: 18px;
          font-weight: 700;
          color: var(--color-primary-ink);
          line-height: 1.2;
        }
        .metric-label {
          font-size: 11px;
          color: var(--color-muted-ink);
          margin-top: 2px;
          line-height: 1.2;
        }
        .metric-divider {
          width: 1px;
          height: 32px;
          background-color: var(--color-neutral-border);
        }
        .hero-card-preview {
          position: sticky;
          top: 84px;
        }
        .artist-profile-card {
          position: relative;
          background-color: var(--color-surface);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .artist-tape-cutout {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%) rotate(-1.5deg);
          width: 88px;
          height: 20px;
          background-color: rgba(196, 178, 245, 0.55);
          border: 1px dashed var(--color-neutral-border-strong);
          border-radius: 2px;
          pointer-events: none;
        }
        [data-theme="dark"] .artist-tape-cutout {
          background-color: rgba(140, 101, 255, 0.35);
        }
        .artist-doodle-cutout {
          position: absolute;
          top: -18px;
          right: -16px;
          color: var(--color-primary-accent);
          opacity: 0.7;
          pointer-events: none;
        }
        @media (max-width: 960px) {
          .artist-doodle-cutout {
            display: none;
          }
        }
        .profile-card-header {
          display: flex;
          gap: 16px;
          align-items: center;
        }
        .profile-image-frame {
          width: 64px;
          height: 64px;
          border-radius: var(--radius-md);
          overflow: hidden;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          flex-shrink: 0;
        }
        .profile-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .profile-name {
          font-size: 16px;
          font-weight: 700;
          color: var(--color-primary-ink);
          line-height: 1.2;
        }
        .profile-role {
          font-size: 12px;
          color: var(--color-muted-ink);
          margin-top: 2px;
        }
        .profile-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          color: var(--color-status-open-ink);
          background-color: var(--color-status-open-bg);
          padding: 2px 8px;
          border-radius: var(--radius-full);
          margin-top: 6px;
          border: 1px solid var(--color-neutral-border);
        }
        .commission-tags-strip {
          border-top: 1px solid var(--color-neutral-border);
          padding-top: 16px;
        }
        .palette-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--color-muted-ink);
          margin-bottom: 8px;
        }
        .commission-tags-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .commission-cutout-tag {
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          background-color: var(--color-secondary-container);
          border: 1px dashed var(--color-neutral-border-strong);
          color: var(--color-primary-ink);
        }
        .featured-spec-box {
          padding: 12px 14px;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
        }
        .spec-title {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--color-primary-ink);
          margin-bottom: 4px;
        }
        .spec-text {
          font-size: 12px;
          color: var(--color-muted-ink);
          line-height: 1.45;
        }
        @media (max-width: 980px) {
          .hero-grid {
            grid-template-columns: 1fr;
          }
          .hero-card-preview {
            position: static;
          }
        }
        @media (max-width: 600px) {
          .hero-heading {
            font-size: 28px;
          }
          .hero-metrics-strip {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          .metric-divider {
            display: none;
          }
        }
      `}</style>
    </section>
  );
};
