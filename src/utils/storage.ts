import { ClaimRequest, ItemCategory, ItemStatus, LostFoundItem, SecurityTier } from '../types';
import { getClaimStatusLabel, getSecurityTierForCategory } from './format';

const STORAGE_KEYS = {
  items: 'lf_kampus_items_v5',
  claims: 'lf_kampus_claims_v5',
} as const;

const LEGACY_KEYS = [
  'lf_kampus_items_v4',
  'lf_kampus_items_v3',
  'lf_kampus_items_v2',
  'lf_kampus_items_v1',
  'lf_kampus_claims_v4',
  'lf_kampus_claims_v3',
  'lf_kampus_claims_v2',
  'lf_kampus_claims_v1',
  'lf_kampus_conversations_v5',
  'lf_kampus_conversations_v4',
  'lf_kampus_conversations_v3',
  'lf_kampus_conversations_v2',
  'lf_kampus_conversations_v1',
];

const VALID_CATEGORIES: ItemCategory[] = [
  'Elektronik',
  'Kartu',
  'Dompet',
  'Kunci',
  'Lainnya',
];

export function normalizeItemStatus(raw: unknown): ItemStatus {
  if (typeof raw === 'string') {
    const val = raw.trim().toLowerCase();
    if (val === 'returned' || val === 'kembali' || val === 'dikembalikan' || val === 'selesai') {
      return 'returned';
    }
  }
  return 'lost';
}

export function normalizeItemCategory(raw: unknown): ItemCategory {
  if (typeof raw === 'string' && VALID_CATEGORIES.includes(raw as ItemCategory)) {
    return raw as ItemCategory;
  }
  return 'Lainnya';
}

export function normalizeSecurityTier(raw: unknown, category: ItemCategory): SecurityTier {
  if (raw === 'tier_1' || raw === 'tier_2') return raw;
  return getSecurityTierForCategory(category);
}

export function normalizeStoredItems(items: LostFoundItem[]): LostFoundItem[] {
  return items.map((item) => {
    const category = normalizeItemCategory(item.category);
    return {
      ...item,
      status: normalizeItemStatus(item.status),
      category,
      securityTier: normalizeSecurityTier(item.securityTier, category),
    };
  });
}

export function normalizeStoredClaims(
  claims: ClaimRequest[],
  items: LostFoundItem[]
): ClaimRequest[] {
  return claims.map((claim, idx) => {
    const matchedItem = items.find((i) => i.id === claim.itemId);
    const tier =
      claim.tier === 'tier_1' || claim.tier === 'tier_2'
        ? claim.tier
        : matchedItem?.securityTier ?? 'tier_2';
    return {
      ...claim,
      tier,
      ticketId:
        claim.ticketId ||
        `TKT-${tier === 'tier_1' ? 'T1' : 'T2'}-${1000 + idx}`,
      verificationStatus: claim.verificationStatus || getClaimStatusLabel(claim.status),
    };
  });
}

export function loadFromStorage<T>(key: keyof typeof STORAGE_KEYS, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: keyof typeof STORAGE_KEYS, value: T): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn('Gagal menyimpan data ke localStorage:', err);
    return false;
  }
}

export function clearAppStorage(): void {
  try {
    Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
    LEGACY_KEYS.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}
