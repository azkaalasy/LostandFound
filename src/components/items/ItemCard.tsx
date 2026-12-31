import { Clock, ChevronRight } from 'lucide-react';
import { LostFoundItem } from '../../types';
import { formatRelativeTime } from '../../utils/format';
import { ItemStatusBadge, SecurityTierBadge } from '../ui/Badge';
import { CategoryIcon } from './CategoryIcon';

interface ItemCardProps {
  item: LostFoundItem;
  onSelect: (item: LostFoundItem) => void;
  /** Compact horizontal on mobile Search page, clean vertical card on tablet/desktop grid */
  compact?: boolean;
  actionLabel?: string;
}

export function ItemCard({
  item,
  onSelect,
  compact = false,
  actionLabel,
}: ItemCardProps) {
  return (
    <article
      onClick={() => onSelect(item)}
      className={`group flex h-full cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-200 hover:border-brand-200 hover:shadow-card-hover active:scale-[0.99] ${
        compact ? 'flex-row md:flex-col' : 'flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-slate-100 ${
          compact
            ? 'h-28 w-28 shrink-0 md:h-auto md:w-full md:aspect-[16/10]'
            : 'aspect-[16/10] w-full'
        }`}
      >
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className={`${compact ? 'hidden md:flex' : 'flex'} absolute left-3 top-3 flex-wrap items-center gap-1.5 pr-3`}>
          <ItemStatusBadge status={item.status} />
          {item.securityTier === 'tier_1' && <SecurityTierBadge tier={item.securityTier} compact />}
        </div>
        <span
          className={`${
            compact ? 'hidden md:inline-flex' : 'inline-flex'
          } absolute bottom-2.5 right-2.5 items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 backdrop-blur-sm shadow-sm`}
        >
          <CategoryIcon category={item.category} className="h-3 w-3 text-[#1D6FE8]" />
          {item.category}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5 md:p-4">
        <div>
          {compact && (
            <div className="mb-1.5 flex items-center justify-between gap-2 md:hidden">
              <div className="flex items-center gap-1.5">
                <ItemStatusBadge status={item.status} />
                {item.securityTier === 'tier_1' && (
                  <SecurityTierBadge tier={item.securityTier} compact />
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <CategoryIcon category={item.category} className="h-3 w-3 text-[#1D6FE8]" />
                {item.category}
              </span>
            </div>
          )}

          <h3 className="text-[14.5px] md:text-[15.5px] font-bold leading-snug text-slate-900 line-clamp-2">
            {item.title}
          </h3>

          <p
            className={`${
              compact ? 'hidden md:line-clamp-2' : 'line-clamp-2'
            } mt-1 text-xs leading-relaxed text-slate-500`}
          >
            {item.shortNote}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          {/* Meta waktu saja — tanpa badge/filter lokasi di samping waktu */}
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium text-slate-500">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{formatRelativeTime(item.reportedAt)}</span>
          </span>

          {actionLabel ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-bold text-[#1D6FE8] group-hover:bg-[#1D6FE8] group-hover:text-white transition-colors">
              {actionLabel}
              <ChevronRight className="h-3 w-3" />
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[11.5px] font-semibold text-[#1D6FE8]">
              Detail
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
