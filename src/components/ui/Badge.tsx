import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { ClaimStatus, ItemStatus, SecurityTier } from '../../types';
import {
  getClaimStatusLabel,
  getItemStatusLabel,
  getSecurityTierBadgeText,
} from '../../utils/format';

interface StatusBadgeProps {
  status: ItemStatus;
  size?: 'sm' | 'md';
}

const ITEM_STATUS_STYLES: Record<ItemStatus, string> = {
  lost: 'bg-[#FEE2E2] text-[#DC2626]',
  returned: 'bg-[#DCFCE7] text-[#15803D]',
};

export function ItemStatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold whitespace-nowrap ${
        ITEM_STATUS_STYLES[status]
      } ${size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'}`}
    >
      {getItemStatusLabel(status)}
    </span>
  );
}

interface TierBadgeProps {
  tier: SecurityTier;
  compact?: boolean;
}

export function SecurityTierBadge({ tier, compact = false }: TierBadgeProps) {
  const isTier1 = tier === 'tier_1';
  const Icon = isTier1 ? ShieldAlert : ShieldCheck;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
        isTier1
          ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80'
          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80'
      }`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {compact ? (isTier1 ? 'Tier 1' : 'Tier 2') : getSecurityTierBadgeText(tier)}
    </span>
  );
}

const CLAIM_STATUS_STYLES: Record<ClaimStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/80',
  approved: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/80',
  rejected: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
  completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
};

export function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${CLAIM_STATUS_STYLES[status]}`}
    >
      {getClaimStatusLabel(status)}
    </span>
  );
}
