export type DashboardRoute =
  | 'dashboard'
  | 'inventory-watches'
  | 'store-mode'
  | 'channels'
  | 'sales'
  | 'analytics'
  | 'clients'
  | 'settings'
  | 'notifications';

export type TimeRange = 'month' | '30d' | 'year';

export type WatchStatus = 'published' | 'draft' | 'sold' | 'archived';

export type WatchCondition = 'New' | 'Unworn' | 'Mint' | 'Very Good' | 'Pre-Owned';

export type ScopeOfDelivery = 'Full set' | 'Box only' | 'Papers only' | 'Watch only';

export interface WatchItem {
  id: string;
  stockNo: string;
  brand: string;
  model: string;
  reference: string;
  year: number | null;
  scopeOfDelivery: ScopeOfDelivery;
  condition: WatchCondition;
  dial: string;
  costPrice: number;
  askingPrice: number;
  businessUnit: string;
  status: WatchStatus;
  photoTargetSet: boolean;
  intakeChecked: boolean;
  serviceAssessed: boolean;
  photos: string[];
  createdAt: number;
}

export interface SaleRecord {
  id: string;
  watchTitle: string;
  clientName: string;
  salePrice: number;
  costPrice: number;
  date: string;
  invoiced: boolean;
}

export interface ChannelItem {
  id: string;
  name: string;
  description: string;
  connected: boolean;
  ordersIn: number;
}

export interface ClientRecord {
  id: string;
  name: string;
  email: string;
  tier: 'Active' | 'VIP' | 'Lead';
  followUpDue: boolean;
}

export interface BusinessProfile {
  completed: boolean;
  fullName: string;
  memberSince: string;
  companyName: string;
  taxId: string;
  country: string;
  currency: 'EUR' | 'USD' | 'CHF' | 'GBP';
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateRegion: string;
  postalCode: string;
  logoUrl: string | null;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export const INITIAL_WATCHES: WatchItem[] = [
  {
    id: 'W-0001',
    stockNo: '0001',
    brand: 'Oris',
    model: 'Big Crown ProPilot Calibre 111',
    reference: '01 111 7711 4163-Set 1 22 72FC',
    year: null,
    scopeOfDelivery: 'Full set',
    condition: 'New',
    dial: 'Grey',
    costPrice: 5200,
    askingPrice: 6449,
    businessUnit: '',
    status: 'published',
    photoTargetSet: false,
    intakeChecked: false,
    serviceAssessed: false,
    photos: [],
    createdAt: Date.now() - 3600_000,
  },
];

export const INITIAL_CHANNELS: ChannelItem[] = [
  {
    id: 'chrono24',
    name: 'Chrono24',
    description: 'Global luxury watch marketplace with automated listing sync.',
    connected: false,
    ordersIn: 0,
  },
  {
    id: 'webstore',
    name: 'KarobarDesk Storefront',
    description: 'Direct-to-collector web catalog with reservation inquiries.',
    connected: false,
    ordersIn: 0,
  },
  {
    id: 'ebay-auth',
    name: 'eBay Authenticity Guarantee',
    description: 'Verified luxury timepiece listings with insured escrow.',
    connected: false,
    ordersIn: 0,
  },
  {
    id: 'instagram',
    name: 'Instagram Catalog',
    description: 'Sync published watches to social shopping inquiries.',
    connected: false,
    ordersIn: 0,
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Complete your business profile',
    detail: 'Add your legal business name and tax details to unlock invoicing and channel sync.',
    time: 'Just now',
    read: false,
  },
  {
    id: 'n-2',
    title: 'Watch listing published',
    detail: 'Oris Big Crown ProPilot Calibre 111 (Stock 0001) is live in inventory at €6,449.',
    time: 'Today',
    read: true,
  },
];

export const INITIAL_PROFILE: BusinessProfile = {
  completed: false,
  fullName: '',
  memberSince: 'Nov 2026',
  companyName: '',
  taxId: '',
  country: '',
  currency: 'EUR',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  stateRegion: '',
  postalCode: '',
  logoUrl: null,
};

export function formatEuro(amount: number): string {
  return `€${Math.round(amount).toLocaleString('en-US')}`;
}

export function formatNextStockNo(watches: WatchItem[]): string {
  const maxNum = watches.reduce((max, w) => {
    const parsed = parseInt(w.stockNo, 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 0);
  return String(maxNum + 1).padStart(4, '0');
}

export function deriveUserIdentity(email: string): {
  fullName: string;
  firstName: string;
  initials: string;
} {
  const local = email.split('@')[0]?.trim() || 'Admin';
  if (local.toLowerCase().startsWith('faizan')) {
    return { fullName: 'Faizan Tariq', firstName: 'Faizan', initials: 'FT' };
  }
  const cleaned = local.replace(/[0-9]+/g, ' ').replace(/[._-]+/g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { fullName: 'Dealer Admin', firstName: 'Dealer', initials: 'DA' };
  }
  const capitalized = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase());
  const firstName = capitalized[0];
  const fullName = capitalized.slice(0, 2).join(' ');
  const initials =
    capitalized.length >= 2
      ? `${capitalized[0][0]}${capitalized[1][0]}`.toUpperCase()
      : firstName.slice(0, 2).toUpperCase();
  return { fullName, firstName, initials };
}
