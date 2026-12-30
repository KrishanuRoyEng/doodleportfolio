import type { CommissionConfig, CommissionOccasion, PriceBreakdown } from '../types';

export const ARTIST_WHATSAPP_NUMBER = '918780538494';
export const ARTIST_PHONE_DISPLAY = '+91 87805 38494';
export const ESTIMATED_DELIVERY_WINDOW = '15–17 days';

export const FORMAT_DETAILS = {
  'Individual A6 Doodle': {
    size: '10.5 × 14.8 cm (A6)',
    description:
      'Single hand-drawn original physical doodle plus a high-resolution digital picture of the completed artwork.'
  },
  'A3 Sheet (Up to 4 A6 Doodles)': {
    size: '29.7 × 42.0 cm (A3)',
    description:
      'Up to 4 individual A6-size doodles arranged on one A3 sheet. Each doodle is priced separately according to its requirements.'
  }
} as const;

export const OCCASION_OPTIONS: CommissionOccasion[] = [
  'Couple Doodle',
  'Family Doodle',
  'Friends & Group Doodle',
  'Birthday & Anniversary',
  'Custom Scene / Memory',
  'Individual Portrait'
];

export const PACKAGING_DETAILS = {
  'Small Order (Plastic Packaging)': {
    priceInr: 180,
    rangeLabel: '₹180',
    description: 'Protective plastic packaging for small individual doodle orders.'
  },
  'Bigger Order (Box Packaging)': {
    priceInr: 250,
    rangeLabel: '₹250–₹290',
    description: 'Sturdy box packaging for larger or multi-doodle orders (₹250–₹290 depending on size).'
  }
} as const;

export function getBaseDoodlePriceForPeople(peopleCount: number): number {
  const clamped = Math.max(1, Math.min(10, Math.round(peopleCount)));
  if (clamped === 1) return 99;
  if (clamped <= 6) return clamped * 100;
  // 7 to 10 people: ₹600 for 6 + ₹50 per additional person
  return 600 + (clamped - 6) * 50;
}

export function calculateCommissionPrice(config: CommissionConfig): PriceBreakdown {
  const people = Math.max(1, Math.min(10, Math.round(config.peopleCount)));
  const baseForPeople = getBaseDoodlePriceForPeople(people);

  // For 1 person, Detailed doodle is ₹150 (vs ₹99 Simple)
  const detailUpgradeInr =
    people === 1 && config.detailLevel === 'Detailed Doodle (Background & Extras)'
      ? 51
      : 0;

  const doodlePriceInr = baseForPeople;
  const pkg = PACKAGING_DETAILS[config.packagingTier];
  const shippingPackagingInr = pkg.priceInr;
  const totalCostInr = doodlePriceInr + detailUpgradeInr + shippingPackagingInr;

  return {
    doodlePriceInr,
    detailUpgradeInr,
    shippingPackagingInr,
    shippingPackagingLabel: pkg.rangeLabel,
    totalCostInr,
    estimatedDeliveryWindow: ESTIMATED_DELIVERY_WINDOW
  };
}

export function formatInr(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}
