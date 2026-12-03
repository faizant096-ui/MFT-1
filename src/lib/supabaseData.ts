import {
  BusinessProfile,
  ClientRecord,
  INITIAL_PROFILE,
  SaleRecord,
  ScopeOfDelivery,
  WatchCondition,
  WatchItem,
  WatchStatus,
} from '../dashboard/types';
import { supabase } from './supabase';

interface WatchRow {
  id: string;
  user_id: string;
  stock_no: string;
  brand: string;
  model: string;
  reference: string;
  year: number | null;
  scope_of_delivery: string;
  condition: string;
  dial: string;
  cost_price: number;
  asking_price: number;
  business_unit: string;
  status: string;
  photo_target_set: boolean;
  intake_checked: boolean;
  service_assessed: boolean;
  photos: string[] | null;
  created_at_ms: number;
}

interface SaleRow {
  id: string;
  user_id: string;
  watch_title: string;
  client_name: string;
  sale_price: number;
  cost_price: number;
  sale_date: string;
  invoiced: boolean;
}

interface ClientRow {
  id: string;
  user_id: string;
  name: string;
  email: string;
  tier: string;
  follow_up_due: boolean;
}

interface DealerProfileRow {
  user_id: string;
  completed: boolean;
  full_name: string;
  member_since: string;
  company_name: string;
  tax_id: string;
  country: string;
  currency: string;
  phone: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state_region: string;
  postal_code: string;
  logo_url: string | null;
}

function isSafeMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return null;
}

function mapWatchRow(row: WatchRow): WatchItem {
  return {
    id: row.id,
    stockNo: row.stock_no,
    brand: row.brand,
    model: row.model,
    reference: row.reference,
    year: row.year,
    scopeOfDelivery: (row.scope_of_delivery as ScopeOfDelivery) || 'Full set',
    condition: (row.condition as WatchCondition) || 'New',
    dial: row.dial || '',
    costPrice: Number(row.cost_price) || 0,
    askingPrice: Number(row.asking_price) || 0,
    businessUnit: row.business_unit || '',
    status: (row.status as WatchStatus) || 'published',
    photoTargetSet: Boolean(row.photo_target_set),
    intakeChecked: Boolean(row.intake_checked),
    serviceAssessed: Boolean(row.service_assessed),
    photos: Array.isArray(row.photos)
      ? row.photos.map((p) => isSafeMediaUrl(p)).filter((p): p is string => Boolean(p))
      : [],
    createdAt: Number(row.created_at_ms) || Date.now(),
  };
}

function toWatchRow(watch: WatchItem, userId: string): WatchRow {
  return {
    id: watch.id,
    user_id: userId,
    stock_no: watch.stockNo,
    brand: watch.brand,
    model: watch.model,
    reference: watch.reference,
    year: watch.year,
    scope_of_delivery: watch.scopeOfDelivery,
    condition: watch.condition,
    dial: watch.dial,
    cost_price: watch.costPrice,
    asking_price: watch.askingPrice,
    business_unit: watch.businessUnit,
    status: watch.status,
    photo_target_set: watch.photoTargetSet,
    intake_checked: watch.intakeChecked,
    service_assessed: watch.serviceAssessed,
    photos: watch.photos.map((p) => isSafeMediaUrl(p)).filter((p): p is string => Boolean(p)),
    created_at_ms: watch.createdAt,
  };
}

function mapSaleRow(row: SaleRow): SaleRecord {
  return {
    id: row.id,
    watchTitle: row.watch_title,
    clientName: row.client_name,
    salePrice: Number(row.sale_price) || 0,
    costPrice: Number(row.cost_price) || 0,
    date: row.sale_date,
    invoiced: Boolean(row.invoiced),
  };
}

function mapClientRow(row: ClientRow): ClientRecord {
  const tier = row.tier === 'VIP' || row.tier === 'Lead' ? row.tier : 'Active';
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    tier,
    followUpDue: Boolean(row.follow_up_due),
  };
}

function mapProfileRow(row: DealerProfileRow): BusinessProfile {
  const currency =
    row.currency === 'USD' || row.currency === 'CHF' || row.currency === 'GBP'
      ? row.currency
      : 'EUR';
  return {
    ...INITIAL_PROFILE,
    completed: Boolean(row.completed),
    fullName: row.full_name || '',
    memberSince: row.member_since || INITIAL_PROFILE.memberSince,
    companyName: row.company_name || '',
    taxId: row.tax_id || '',
    country: row.country || '',
    currency,
    phone: row.phone || '',
    addressLine1: row.address_line_1 || '',
    addressLine2: row.address_line_2 || '',
    city: row.city || '',
    stateRegion: row.state_region || '',
    postalCode: row.postal_code || '',
    logoUrl: isSafeMediaUrl(row.logo_url),
  };
}

export interface WorkspaceSnapshot {
  watches: WatchItem[] | null;
  sales: SaleRecord[] | null;
  clients: ClientRecord[] | null;
  profile: BusinessProfile | null;
}

export async function fetchWorkspaceData(userId: string): Promise<WorkspaceSnapshot | null> {
  if (!supabase || !userId) return null;

  try {
    const [watchesRes, salesRes, clientsRes, profileRes] = await Promise.all([
      supabase
        .from('watches')
        .select('*')
        .eq('user_id', userId)
        .order('created_at_ms', { ascending: false }),
      supabase.from('sales').select('*').eq('user_id', userId),
      supabase.from('clients').select('*').eq('user_id', userId),
      supabase.from('dealer_profiles').select('*').eq('user_id', userId).maybeSingle(),
    ]);

    return {
      watches: !watchesRes.error && Array.isArray(watchesRes.data)
        ? (watchesRes.data as WatchRow[]).map(mapWatchRow)
        : null,
      sales: !salesRes.error && Array.isArray(salesRes.data)
        ? (salesRes.data as SaleRow[]).map(mapSaleRow)
        : null,
      clients: !clientsRes.error && Array.isArray(clientsRes.data)
        ? (clientsRes.data as ClientRow[]).map(mapClientRow)
        : null,
      profile: !profileRes.error && profileRes.data
        ? mapProfileRow(profileRes.data as DealerProfileRow)
        : null,
    };
  } catch {
    return null;
  }
}

export async function upsertWatchInSupabase(watch: WatchItem, userId?: string): Promise<void> {
  if (!supabase || !userId) return;
  try {
    await supabase.from('watches').upsert(toWatchRow(watch, userId), { onConflict: 'id' });
  } catch {
    // Gracefully keep local state if schema is not provisioned yet
  }
}

export async function upsertWatchesInSupabase(watches: WatchItem[], userId?: string): Promise<void> {
  if (!supabase || !userId || watches.length === 0) return;
  try {
    await supabase
      .from('watches')
      .upsert(
        watches.map((w) => toWatchRow(w, userId)),
        { onConflict: 'id' },
      );
  } catch {
    // Gracefully keep local state if schema is not provisioned yet
  }
}

export async function updateWatchesStatusInSupabase(
  ids: string[],
  status: WatchStatus,
  userId?: string,
): Promise<void> {
  if (!supabase || !userId || ids.length === 0) return;
  try {
    await supabase.from('watches').update({ status }).eq('user_id', userId).in('id', ids);
  } catch {
    // Ignore when table is not yet created
  }
}

export async function deleteWatchesInSupabase(ids: string[], userId?: string): Promise<void> {
  if (!supabase || !userId || ids.length === 0) return;
  try {
    await supabase.from('watches').delete().eq('user_id', userId).in('id', ids);
  } catch {
    // Ignore when table is not yet created
  }
}

export async function insertSaleInSupabase(sale: SaleRecord, userId?: string): Promise<void> {
  if (!supabase || !userId) return;
  try {
    await supabase.from('sales').upsert(
      {
        id: sale.id,
        user_id: userId,
        watch_title: sale.watchTitle,
        client_name: sale.clientName,
        sale_price: sale.salePrice,
        cost_price: sale.costPrice,
        sale_date: sale.date,
        invoiced: sale.invoiced,
      },
      { onConflict: 'id' },
    );
  } catch {
    // Ignore when table is not yet created
  }
}

export async function insertClientInSupabase(client: ClientRecord, userId?: string): Promise<void> {
  if (!supabase || !userId) return;
  try {
    await supabase.from('clients').upsert(
      {
        id: client.id,
        user_id: userId,
        name: client.name,
        email: client.email,
        tier: client.tier,
        follow_up_due: client.followUpDue,
      },
      { onConflict: 'id' },
    );
  } catch {
    // Ignore when table is not yet created
  }
}

export async function upsertDealerProfileInSupabase(
  profile: BusinessProfile,
  userId?: string,
): Promise<void> {
  if (!supabase || !userId) return;
  try {
    await supabase.from('dealer_profiles').upsert(
      {
        user_id: userId,
        completed: profile.completed,
        full_name: profile.fullName,
        member_since: profile.memberSince,
        company_name: profile.companyName,
        tax_id: profile.taxId,
        country: profile.country,
        currency: profile.currency,
        phone: profile.phone,
        address_line_1: profile.addressLine1,
        address_line_2: profile.addressLine2,
        city: profile.city,
        state_region: profile.stateRegion,
        postal_code: profile.postalCode,
        logo_url: isSafeMediaUrl(profile.logoUrl),
      },
      { onConflict: 'user_id' },
    );
  } catch {
    // Ignore when table is not yet created
  }
}
