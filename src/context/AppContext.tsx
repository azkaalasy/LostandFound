import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppRoute,
  ClaimPhotoMeta,
  ClaimRequest,
  ClaimStatus,
  ItemCategory,
  ItemReportType,
  LostFoundItem,
  ToastMessage,
} from '../types';
import { INITIAL_CLAIMS, INITIAL_ITEMS } from '../data/mockItems';
import {
  createPlaceholderImage,
  generateReportCode,
  generateTicketId,
  getSecurityTierForCategory,
} from '../utils/format';
import {
  clearAppStorage,
  loadFromStorage,
  normalizeStoredClaims,
  normalizeStoredItems,
  saveToStorage,
} from '../utils/storage';

interface NewReportInput {
  type: ItemReportType;
  title: string;
  category: ItemCategory;
  description: string;
  location: string;
  shortNote?: string;
  eventDate: string;
  eventTime: string;
  reporterName: string;
  reporterContact: string;
  reporterEmail?: string;
  pickupPoint?: string;
  imageUrl?: string;
}

interface NewClaimInput {
  itemId: string;
  claimantName: string;
  uniqueTrait: string;
  phone?: string;
  email?: string;
  additionalNote?: string;
  selfiePhoto?: ClaimPhotoMeta;
  ktpPhoto?: ClaimPhotoMeta;
  securityLogConsent?: boolean;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  goBack: () => void;

  items: LostFoundItem[];
  claims: ClaimRequest[];

  pendingVerificationsCount: number;

  getItemById: (id: string) => LostFoundItem | undefined;
  getClaimById: (id: string) => ClaimRequest | undefined;

  addReport: (input: NewReportInput) => LostFoundItem;
  submitClaim: (input: NewClaimInput) => ClaimRequest;
  decideClaim: (claimId: string, decision: 'approved' | 'rejected') => void;
  resetDemoData: () => void;

  toast: ToastMessage | null;
  showToast: (text: string, variant?: ToastMessage['variant']) => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [routeStack, setRouteStack] = useState<AppRoute[]>([{ name: 'home' }]);

  const [items, setItems] = useState<LostFoundItem[]>(() =>
    normalizeStoredItems(loadFromStorage('items', INITIAL_ITEMS))
  );
  const [claims, setClaims] = useState<ClaimRequest[]>(() =>
    normalizeStoredClaims(loadFromStorage('claims', INITIAL_CLAIMS), INITIAL_ITEMS)
  );

  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    saveToStorage('items', items);
  }, [items]);

  useEffect(() => {
    saveToStorage('claims', claims);
  }, [claims]);

  const route = routeStack[routeStack.length - 1];

  const navigate = useCallback((next: AppRoute) => {
    setRouteStack((prev) => {
      // Reset stack on main bottom-tab switches to keep navigation clean
      if (next.name === 'home' || next.name === 'search' || next.name === 'report' || next.name === 'verification') {
        return [next];
      }
      return [...prev.slice(-8), next];
    });
  }, []);

  const goBack = useCallback(() => {
    setRouteStack((prev) => {
      if (prev.length <= 1) return [{ name: 'home' }];
      return prev.slice(0, -1);
    });
  }, []);

  const showToast = useCallback((text: string, variant: ToastMessage['variant'] = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, text, variant });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const getItemById = useCallback(
    (id: string) => items.find((it) => it.id === id),
    [items]
  );

  const getClaimById = useCallback(
    (id: string) => claims.find((c) => c.id === id),
    [claims]
  );

  const addReport = useCallback((input: NewReportInput): LostFoundItem => {
    const nowIso = new Date().toISOString();
    const newItem: LostFoundItem = {
      id: `item-${Date.now()}`,
      code: generateReportCode(input.type),
      title: input.title.trim(),
      category: input.category,
      type: input.type,
      status: 'lost',
      securityTier: getSecurityTierForCategory(input.category),
      location: input.location.trim(),
      shortNote:
        input.shortNote?.trim() ||
        (input.type === 'found' ? 'Baru saja dilaporkan ditemukan' : 'Baru saja dilaporkan hilang'),
      description: input.description.trim(),
      imageUrl: input.imageUrl || createPlaceholderImage(input.title.trim()),
      reportedAt: nowIso,
      eventDate: input.eventDate,
      eventTime: input.eventTime,
      reporterName: input.reporterName.trim(),
      reporterContact: input.reporterContact.trim(),
      reporterEmail: input.reporterEmail?.trim() || undefined,
      pickupPoint:
        input.pickupPoint?.trim() ||
        (input.type === 'found' ? input.location.trim() : 'Koordinasi via WhatsApp'),
    };
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const submitClaim = useCallback(
    (input: NewClaimInput): ClaimRequest => {
      const nowIso = new Date().toISOString();
      const targetItem = items.find((i) => i.id === input.itemId);
      const claimId = `claim-${Date.now()}`;
      const claimant = input.claimantName.trim() || 'Pengklaim Kampus';
      const tier = targetItem?.securityTier ?? 'tier_2';
      const ticketId = generateTicketId(tier);
      const isTier1 = tier === 'tier_1';

      const newClaim: ClaimRequest = {
        id: claimId,
        ticketId,
        itemId: input.itemId,
        tier,
        claimantName: claimant,
        uniqueTrait:
          input.uniqueTrait.trim() ||
          (isTier1 ? 'Verifikasi identitas ketat Tier 1 dilampirkan.' : ''),
        phone: input.phone?.trim() || undefined,
        email: input.email?.trim() || undefined,
        additionalNote: input.additionalNote?.trim() || undefined,
        selfiePhoto: input.selfiePhoto,
        ktpPhoto: input.ktpPhoto,
        securityLogConsent: input.securityLogConsent,
        createdAt: nowIso,
        status: 'pending',
        verificationStatus: 'Menunggu Verifikasi',
      };

      setClaims((prev) => [newClaim, ...prev]);

      return newClaim;
    },
    [items]
  );

  const decideClaim = useCallback(
    (claimId: string, decision: 'approved' | 'rejected') => {
      const nowIso = new Date().toISOString();
      const target = claims.find((c) => c.id === claimId);
      if (!target) return;

      const isApproved = decision === 'approved';
      const nextClaimStatus: ClaimStatus = isApproved ? 'completed' : 'rejected';

      setClaims((prev) =>
        prev.map((c) =>
          c.id === claimId
            ? {
                ...c,
                status: nextClaimStatus,
                verificationStatus: isApproved ? 'Barang Kembali' : 'Ditolak',
                decisionAt: nowIso,
                ...(isApproved
                  ? {
                      completedAt: nowIso,
                      handoverNote:
                        c.handoverNote || 'Barang telah dikembalikan kepada pemiliknya.',
                    }
                  : {}),
              }
            : c
        )
      );

      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== target.itemId) return it;
          // Status kembali otomatis saat klaim disetujui; ditolak mengembalikan ke Hilang
          // agar pemilik sebenarnya dapat mengajukan klaim.
          return { ...it, status: isApproved ? 'returned' : 'lost' };
        })
      );

      showToast(
        isApproved
          ? 'Klaim disetujui. Status barang otomatis Kembali.'
          : 'Permintaan verifikasi telah ditolak.',
        isApproved ? 'success' : 'info'
      );
    },
    [claims, showToast]
  );

  const resetDemoData = useCallback(() => {
    clearAppStorage();
    setItems(INITIAL_ITEMS);
    setClaims(INITIAL_CLAIMS);
    showToast('Data demo dikembalikan ke awal.', 'info');
  }, [showToast]);

  const pendingVerificationsCount = useMemo(
    () => claims.filter((c) => c.status === 'pending').length,
    [claims]
  );

  const value: AppContextValue = {
    route,
    navigate,
    goBack,
    items,
    claims,
    pendingVerificationsCount,
    getItemById,
    getClaimById,
    addReport,
    submitClaim,
    decideClaim,
    resetDemoData,
    toast,
    showToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
