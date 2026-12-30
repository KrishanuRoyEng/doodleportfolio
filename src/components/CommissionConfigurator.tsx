import React from 'react';
import { 
  Invoice01Icon, 
  Clock01Icon, 
  CheckmarkCircle01Icon, 
  ArrowRight01Icon,
  Message01Icon
} from 'hugeicons-react';
import type { 
  CommissionConfig, 
  CommissionFormat, 
  CommissionOccasion,
  DoodleDetailLevel,
  PackagingTier,
  PriceBreakdown 
} from '../types';
import { 
  ARTIST_PHONE_DISPLAY,
  ARTIST_WHATSAPP_NUMBER,
  ESTIMATED_DELIVERY_WINDOW,
  FORMAT_DETAILS, 
  OCCASION_OPTIONS,
  PACKAGING_DETAILS,
  getBaseDoodlePriceForPeople,
  formatInr 
} from '../utils/pricing';

interface CommissionConfiguratorProps {
  config: CommissionConfig;
  onChangeConfig: (updater: (prev: CommissionConfig) => CommissionConfig) => void;
  priceBreakdown: PriceBreakdown;
  onTransferToForm: () => void;
}

export const CommissionConfigurator: React.FC<CommissionConfiguratorProps> = ({
  config,
  onChangeConfig,
  priceBreakdown,
  onTransferToForm
}) => {
  const handleFormatChange = (format: CommissionFormat) => {
    onChangeConfig((prev) => ({ ...prev, format }));
  };

  const handleOccasionChange = (occasion: CommissionOccasion) => {
    onChangeConfig((prev) => ({ ...prev, occasion }));
  };

  const handlePeopleChange = (count: number) => {
    onChangeConfig((prev) => ({ ...prev, peopleCount: count }));
  };

  const handleDetailChange = (detailLevel: DoodleDetailLevel) => {
    onChangeConfig((prev) => ({ ...prev, detailLevel }));
  };

  const handlePackagingChange = (packagingTier: PackagingTier) => {
    onChangeConfig((prev) => ({ ...prev, packagingTier }));
  };

  const handleReset = () => {
    onChangeConfig(() => ({
      format: 'Individual A6 Doodle',
      occasion: 'Couple Doodle',
      peopleCount: 2,
      detailLevel: 'Simple Doodle',
      packagingTier: 'Small Order (Plastic Packaging)'
    }));
  };

  return (
    <section id="commission" className="configurator-section">
      <div className="container">
        <div className="section-head">
          <span className="section-label">Commission Pricing &amp; Calculator</span>
          <h2 className="section-title">Configure Commission</h2>
          <p className="section-desc">
            Select paper format, commission type, number of people (up to 10 in one frame), detail level, and shipping packaging to calculate your exact quote in INR.
          </p>
        </div>

        <div className="configurator-grid">
          {/* Controls Column */}
          <div className="configurator-controls">
            {/* Step 1: Paper Format */}
            <div className="config-block">
              <div className="config-block-header">
                <span className="block-step font-mono">01</span>
                <div>
                  <h3 className="block-title">Paper Size &amp; Sheet Layout</h3>
                  <div className="block-subtitle">Individual A6 doodle or up to 4 separate A6 doodles on a single A3 sheet.</div>
                </div>
              </div>

              <div className="format-options-grid">
                {(Object.keys(FORMAT_DETAILS) as CommissionFormat[]).map((fmt) => {
                  const isSelected = config.format === fmt;
                  const details = FORMAT_DETAILS[fmt];
                  return (
                    <button
                      key={fmt}
                      type="button"
                      className={`format-card-btn ${isSelected ? 'format-card-selected' : ''}`}
                      onClick={() => handleFormatChange(fmt)}
                    >
                      <div className="format-card-top">
                        <span className="format-name">{fmt}</span>
                      </div>
                      <div className="format-spec font-mono">{details.size}</div>
                      <p className="format-desc">{details.description}</p>
                      <div className="format-footer">
                        <span className="format-days font-mono">
                          <Clock01Icon size={12} />
                          {ESTIMATED_DELIVERY_WINDOW} delivery
                        </span>
                        {isSelected && (
                          <span className="selected-indicator">
                            <CheckmarkCircle01Icon size={14} />
                            Selected
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: People in Frame */}
            <div className="config-block">
              <div className="config-block-header">
                <span className="block-step font-mono">02</span>
                <div>
                  <h3 className="block-title">People in the Same Frame (Up to 10)</h3>
                  <div className="block-subtitle">
                    1 person: ₹99 simple / ₹150 detailed · 2–6 people: ₹100/person · 7–10 people: +₹50 per additional person.
                  </div>
                </div>
              </div>

              <div className="subject-stepper-row">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((count) => {
                  const isSelected = config.peopleCount === count;
                  const price = getBaseDoodlePriceForPeople(count);
                  return (
                    <button
                      key={count}
                      type="button"
                      className={`stepper-btn ${isSelected ? 'stepper-btn-selected' : ''}`}
                      onClick={() => handlePeopleChange(count)}
                    >
                      <div className="stepper-count font-mono">{count}</div>
                      <div className="stepper-label">{count === 1 ? 'Person' : 'People'}</div>
                      <div className="stepper-cost font-mono">{formatInr(price)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Detail Level & Commission Type */}
            <div className="config-block">
              <div className="config-block-header">
                <span className="block-step font-mono">03</span>
                <div>
                  <h3 className="block-title">Detail Level &amp; Commission Type</h3>
                  <div className="block-subtitle">Choose simple vs. detailed (for 1 person) and your commission category.</div>
                </div>
              </div>

              <div className="usage-row" style={{ marginBottom: '12px' }}>
                {(['Simple Doodle', 'Detailed Doodle (Background & Extras)'] as DoodleDetailLevel[]).map((lvl) => {
                  const isSelected = config.detailLevel === lvl;
                  const feeLabel =
                    config.peopleCount === 1
                      ? lvl === 'Simple Doodle'
                        ? '₹99'
                        : '₹150 (+₹51)'
                      : 'Included in frame rate';
                  return (
                    <button
                      key={lvl}
                      type="button"
                      className={`usage-card ${isSelected ? 'usage-card-selected' : ''}`}
                      onClick={() => handleDetailChange(lvl)}
                    >
                      <div className="usage-card-top">
                        <span className="usage-title">{lvl}</span>
                        <span className="usage-fee font-mono">{feeLabel}</span>
                      </div>
                      <p className="usage-desc">
                        {lvl === 'Simple Doodle'
                          ? 'Clean, expressive hand-drawn doodle portrait with minimal accents.'
                          : 'Includes background elements and additional personalised details.'}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="segment-grid">
                {OCCASION_OPTIONS.map((occ) => {
                  const isSelected = config.occasion === occ;
                  return (
                    <button
                      key={occ}
                      type="button"
                      className={`segment-card ${isSelected ? 'segment-card-selected' : ''}`}
                      onClick={() => handleOccasionChange(occ)}
                    >
                      <div className="segment-card-top">
                        <span className="segment-title">{occ}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Shipping & Packaging */}
            <div className="config-block">
              <div className="config-block-header">
                <span className="block-step font-mono">04</span>
                <div>
                  <h3 className="block-title">Shipping &amp; Packaging</h3>
                  <div className="block-subtitle">Includes both the original physical hand-drawn copy and a digital picture.</div>
                </div>
              </div>

              <div className="usage-row">
                {(Object.keys(PACKAGING_DETAILS) as PackagingTier[]).map((tier) => {
                  const isSelected = config.packagingTier === tier;
                  const info = PACKAGING_DETAILS[tier];
                  return (
                    <button
                      key={tier}
                      type="button"
                      className={`usage-card ${isSelected ? 'usage-card-selected' : ''}`}
                      onClick={() => handlePackagingChange(tier)}
                    >
                      <div className="usage-card-top">
                        <span className="usage-title">{tier}</span>
                        <span className="usage-fee font-mono">{info.rangeLabel}</span>
                      </div>
                      <p className="usage-desc">{info.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 5: Custom Concepts & Studio Policies */}
            <div className="config-block">
              <div className="config-block-header">
                <span className="block-step font-mono">05</span>
                <div>
                  <h3 className="block-title">Policies &amp; Custom Concepts</h3>
                  <div className="block-subtitle">Important studio terms before placing your commission.</div>
                </div>
              </div>

              <div className="addons-list">
                <div className="form-checkbox-row" style={{ cursor: 'default' }}>
                  <div className="checkbox-info">
                    <div className="checkbox-title-row">
                      <span className="addon-name">What You Receive</span>
                    </div>
                    <div className="checkbox-desc">
                      An original physical, hand-drawn copy of your doodle plus a digital picture of the completed artwork.
                    </div>
                  </div>
                </div>

                <div className="form-checkbox-row" style={{ cursor: 'default' }}>
                  <div className="checkbox-info">
                    <div className="checkbox-title-row">
                      <span className="addon-name">Payment &amp; Revisions Policy</span>
                    </div>
                    <div className="checkbox-desc">
                      Full payment is required in advance before starting. Manageable revision requests are free of charge, though changes impossible on the existing hand-drawn illustration cannot be guaranteed.
                    </div>
                  </div>
                </div>

                <a
                  href={`https://wa.me/${ARTIST_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    'Hi Akansha! I would like to discuss a custom doodle concept / special request.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="form-checkbox-row"
                >
                  <div className="checkbox-info">
                    <div className="checkbox-title-row">
                      <span className="addon-name" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Message01Icon size={15} />
                        Custom Concepts or Special Requests?
                      </span>
                      <span className="addon-fee font-mono">{ARTIST_PHONE_DISPLAY}</span>
                    </div>
                    <div className="checkbox-desc">
                      Contact Akansha directly on WhatsApp at 8780538494 to discuss custom scenes, recreated memories, or multi-doodle A3 sheets.
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* Sticky Itemized Price Summary Card */}
          <div className="configurator-summary-col">
            <div className="price-summary-card">
              <div className="summary-header">
                <div className="summary-title-group">
                  <Invoice01Icon size={16} />
                  <span className="summary-title">Itemized Quote</span>
                </div>
                <button 
                  type="button" 
                  className="reset-btn font-mono"
                  onClick={handleReset}
                >
                  Reset defaults
                </button>
              </div>

              <div className="breakdown-items-list">
                <div className="breakdown-row">
                  <span className="breakdown-name">
                    {config.format}
                  </span>
                  <span className="breakdown-val font-mono">{config.occasion}</span>
                </div>

                <div className="breakdown-row">
                  <span className="breakdown-name">
                    {config.peopleCount} {config.peopleCount === 1 ? 'person' : 'people'} in frame
                  </span>
                  <span className="breakdown-val font-mono">{formatInr(priceBreakdown.doodlePriceInr)}</span>
                </div>

                {priceBreakdown.detailUpgradeInr > 0 && (
                  <div className="breakdown-row breakdown-addon">
                    <span className="breakdown-name">Detailed Doodle Upgrade</span>
                    <span className="breakdown-val font-mono">+{formatInr(priceBreakdown.detailUpgradeInr)}</span>
                  </div>
                )}

                <div className="breakdown-row">
                  <span className="breakdown-name">
                    {config.packagingTier}
                  </span>
                  <span className="breakdown-val font-mono">{priceBreakdown.shippingPackagingLabel}</span>
                </div>
              </div>

              <div className="turnaround-estimate-box">
                <div className="turnaround-icon-cell">
                  <Clock01Icon size={16} />
                </div>
                <div>
                  <div className="turnaround-label">Estimated Delivery Time</div>
                  <div className="turnaround-value font-mono">
                    {priceBreakdown.estimatedDeliveryWindow} (Physical + Digital copy)
                  </div>
                </div>
              </div>

              <div className="total-calculation-box">
                <div className="total-meta">
                  <span className="total-label">Estimated Total</span>
                  <span className="total-tax-note">Full advance payment · INR (₹)</span>
                </div>
                <div className="total-number font-mono">
                  {formatInr(priceBreakdown.totalCostInr)}
                </div>
              </div>

              <div className="summary-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-full btn-lg"
                  onClick={onTransferToForm}
                >
                  <span>Transfer to request form</span>
                  <ArrowRight01Icon size={16} />
                </button>
              </div>

              <div className="summary-guarantee-note">
                <p>
                  Includes original physical doodle + digital picture. Full payment required in advance. Manageable revisions are free of charge.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .configurator-section {
          padding: 56px 0;
          background-color: transparent;
          border-bottom: 1px solid var(--color-neutral-border);
        }
        .section-head {
          margin-bottom: 32px;
        }
        .configurator-grid {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 36px;
          align-items: start;
        }
        .configurator-controls {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }
        .config-block {
          background-color: var(--color-surface);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-lg);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .config-block-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .block-step {
          width: 28px;
          height: 28px;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          color: var(--color-primary-accent);
          flex-shrink: 0;
        }
        .block-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--color-primary-ink);
          line-height: 1.2;
        }
        .block-subtitle {
          font-size: 12px;
          color: var(--color-muted-ink);
          margin-top: 2px;
        }
        .format-options-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .format-card-btn {
          text-align: left;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          transition: background-color 0.12s ease, border-color 0.12s ease;
        }
        .format-card-btn:hover {
          background-color: var(--color-secondary-container-hover);
        }
        .format-card-selected {
          background-color: var(--color-surface);
          border-color: var(--color-neutral-border-strong);
        }
        .format-card-top {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }
        .format-name {
          font-size: 13px;
          font-weight: 700;
          color: var(--color-primary-ink);
        }
        .format-price {
          font-size: 15px;
          font-weight: 700;
          color: var(--color-primary-accent);
        }
        .format-spec {
          font-size: 10px;
          color: var(--color-primary-accent);
          font-weight: 600;
        }
        .format-desc {
          font-size: 11px;
          color: var(--color-muted-ink);
          line-height: 1.4;
          min-height: 44px;
        }
        .format-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          color: var(--color-muted-ink);
          margin-top: auto;
          padding-top: 6px;
          border-top: 1px solid var(--color-neutral-border);
        }
        .format-days {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .selected-indicator {
          display: flex;
          align-items: center;
          gap: 4px;
          color: var(--color-primary-accent);
          font-weight: 600;
        }
        .subject-stepper-row {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 10px;
        }
        @media (max-width: 720px) {
          .subject-stepper-row {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @media (max-width: 440px) {
          .subject-stepper-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        .stepper-btn {
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
          padding: 12px 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          transition: background-color 0.12s ease;
        }
        .stepper-btn:hover {
          background-color: var(--color-secondary-container-hover);
        }
        .stepper-btn-selected {
          background-color: var(--color-surface);
          border-color: var(--color-neutral-border-strong);
        }
        .stepper-count {
          font-size: 20px;
          font-weight: 700;
          color: var(--color-primary-ink);
          line-height: 1;
        }
        .stepper-label {
          font-size: 11px;
          font-weight: 600;
          color: var(--color-primary-ink);
        }
        .stepper-cost {
          font-size: 11px;
          color: var(--color-primary-accent);
          font-weight: 600;
        }
        .segment-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        .segment-card {
          text-align: left;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          transition: background-color 0.12s ease;
        }
        .segment-card:hover {
          background-color: var(--color-secondary-container-hover);
        }
        .segment-card-selected {
          background-color: var(--color-surface);
          border-color: var(--color-neutral-border-strong);
        }
        .segment-card-top {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }
        .segment-title {
          font-size: 13px;
          font-weight: 700;
          color: var(--color-primary-ink);
        }
        .segment-cost {
          font-size: 12px;
          font-weight: 700;
          color: var(--color-primary-accent);
        }
        .segment-detail {
          font-size: 11px;
          color: var(--color-muted-ink);
          line-height: 1.4;
        }
        .usage-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .usage-card {
          text-align: left;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          transition: background-color 0.12s ease;
        }
        .usage-card:hover {
          background-color: var(--color-secondary-container-hover);
        }
        .usage-card-selected {
          background-color: var(--color-surface);
          border-color: var(--color-neutral-border-strong);
        }
        .usage-card-top {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }
        .usage-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--color-primary-ink);
        }
        .usage-fee {
          font-size: 12px;
          font-weight: 700;
          color: var(--color-primary-accent);
        }
        .usage-desc {
          font-size: 12px;
          color: var(--color-muted-ink);
          line-height: 1.45;
        }
        .addons-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .checkbox-info {
          flex: 1;
        }
        .checkbox-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .addon-name {
          font-size: 13px;
          font-weight: 600;
          color: var(--color-primary-ink);
        }
        .addon-fee {
          font-size: 12px;
          font-weight: 700;
          color: var(--color-primary-accent);
        }
        .checkbox-desc {
          font-size: 11px;
          color: var(--color-muted-ink);
          margin-top: 2px;
          line-height: 1.35;
        }
        .configurator-summary-col {
          position: sticky;
          top: 84px;
        }
        .price-summary-card {
          background-color: var(--color-surface);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .summary-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--color-neutral-border);
          padding-bottom: 12px;
        }
        .summary-title-group {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 700;
          color: var(--color-primary-ink);
        }
        .reset-btn {
          font-size: 11px;
          color: var(--color-muted-ink);
          text-decoration: underline;
        }
        .reset-btn:hover {
          color: var(--color-primary-ink);
        }
        .breakdown-items-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          border-bottom: 1px solid var(--color-neutral-border);
          padding-bottom: 16px;
        }
        .breakdown-row {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
        }
        .breakdown-name {
          color: var(--color-muted-ink);
        }
        .breakdown-val {
          font-weight: 600;
          color: var(--color-primary-ink);
        }
        .breakdown-addon {
          color: var(--color-primary-accent);
        }
        .turnaround-estimate-box {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: var(--radius-md);
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
        }
        .turnaround-icon-cell {
          color: var(--color-primary-accent);
        }
        .turnaround-label {
          font-size: 11px;
          color: var(--color-muted-ink);
        }
        .turnaround-value {
          font-size: 12px;
          font-weight: 700;
          color: var(--color-primary-ink);
          margin-top: 2px;
        }
        .total-calculation-box {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          background-color: var(--color-secondary-container);
          border: 1px solid var(--color-neutral-border);
          border-radius: var(--radius-md);
        }
        .total-meta {
          display: flex;
          flex-direction: column;
        }
        .total-label {
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--color-primary-ink);
        }
        .total-tax-note {
          font-size: 11px;
          color: var(--color-muted-ink);
        }
        .total-number {
          font-size: 28px;
          font-weight: 700;
          color: var(--color-primary-accent);
        }
        .summary-actions {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .summary-guarantee-note {
          font-size: 11px;
          color: var(--color-muted-ink);
          line-height: 1.45;
          text-align: center;
        }
        @media (max-width: 980px) {
          .configurator-grid {
            grid-template-columns: 1fr;
          }
          .configurator-summary-col {
            position: static;
          }
          .format-options-grid,
          .segment-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
};
