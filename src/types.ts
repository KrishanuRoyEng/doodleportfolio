export type WorkCategory = 'All works' | 'Character' | 'Couple' | 'Pet' | 'Sticker sheet';

export type WorkFormat =
  | 'Mini Art Card (A6)'
  | 'Original Artwork (A5)'
  | 'Framed Masterpiece (A4)';

export type CommissionFormat =
  | 'Individual A6 Doodle'
  | 'A3 Sheet (Up to 4 A6 Doodles)';

export type DoodleDetailLevel =
  | 'Simple Doodle'
  | 'Detailed Doodle (Background & Extras)';

export type CommissionOccasion =
  | 'Couple Doodle'
  | 'Family Doodle'
  | 'Friends & Group Doodle'
  | 'Birthday & Anniversary'
  | 'Custom Scene / Memory'
  | 'Individual Portrait';

export type PackagingTier =
  | 'Small Order (Plastic Packaging)'
  | 'Bigger Order (Box Packaging)';

export interface WorkItem {
  id: string;
  title: string;
  category: 'Character' | 'Couple' | 'Pet' | 'Sticker sheet';
  format: WorkFormat | 'Handmade Sticker Sheet';
  dimensions: string;
  medium: string;
  paperType: string;
  completionYear: string;
  imageUrl: string;
  colorTokens: string[];
  description: string;
  turnaroundDays: number;
  baseRateInr: number;
}

export interface CommissionConfig {
  format: CommissionFormat;
  occasion: CommissionOccasion;
  peopleCount: number;
  detailLevel: DoodleDetailLevel;
  packagingTier: PackagingTier;
}

export interface PriceBreakdown {
  doodlePriceInr: number;
  detailUpgradeInr: number;
  shippingPackagingInr: number;
  shippingPackagingLabel: string;
  totalCostInr: number;
  estimatedDeliveryWindow: string;
}

export interface ReviewItem {
  id: string;
  clientName: string;
  clientHandle: string;
  commissionedFormat: string;
  location: string;
  date: string;
  turnaroundTime: string;
  quote: string;
  verifiedOrder: boolean;
}

export interface RequestSubmissionData {
  clientName: string;
  email: string;
  phoneWhatsapp: string;
  shippingCity: string;
  referenceUrl: string;
  projectNotes: string;
  deadlineDate?: string;
  config: CommissionConfig;
  priceBreakdown: PriceBreakdown;
  referenceId: string;
  submittedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  section: string;
  imageUrl: string;
  width: number;
  height: number;
  sourceHash?: string;
}

export interface GalleryManifest {
  syncedAt: string | null;
  driveFolderUrl: string;
  creatorAvatarUrl?: string | null;
  sections: string[];
  items: GalleryItem[];
}
