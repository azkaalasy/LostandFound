import { useMemo, useState } from 'react';
import { Clock, RotateCcw, Search, SearchX, Tag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ITEM_CATEGORIES } from '../data/mockItems';
import { ItemCategory, SecurityTier, TimeFilter } from '../types';
import { CategoryIcon } from '../components/items/CategoryIcon';
import { ItemCard } from '../components/items/ItemCard';
import { PageHeader } from '../components/layout/PageHeader';
import { DatePicker } from '../components/ui/DatePicker';
import { formatShortDate, isSameCalendarDay } from '../utils/format';

type StatusFilter = 'all' | 'lost' | 'returned';
type TierFilter = 'all' | SecurityTier;

const TIME_OPTIONS: Array<{ value: TimeFilter; label: string }> = [
  { value: 'all', label: 'Semua Waktu' },
  { value: 'today', label: 'Hari Ini' },
  { value: 'week', label: '7 Hari Terakhir' },
  { value: 'two_weeks', label: '2 Minggu Terakhir' },
  { value: 'month', label: '30 Hari Terakhir' },
];

export function SearchPage({ initialCategory }: { initialCategory?: ItemCategory | 'Semua' }) {
  const { items, navigate } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'Semua'>(
    initialCategory ?? 'Semua'
  );
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [selectedDate, setSelectedDate] = useState('');

  const hasActiveFilters =
    query.trim().length > 0 ||
    statusFilter !== 'all' ||
    tierFilter !== 'all' ||
    categoryFilter !== 'Semua' ||
    timeFilter !== 'all' ||
    selectedDate.length > 0;

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setTierFilter('all');
    setCategoryFilter('Semua');
    setTimeFilter('all');
    setSelectedDate('');
  };

  const handleDateChange = (val: string) => {
    setSelectedDate(val);
    if (val) {
      setTimeFilter('custom');
    } else if (timeFilter === 'custom') {
      setTimeFilter('all');
    }
  };

  const handleTimeOptionClick = (option: TimeFilter) => {
    setTimeFilter(option);
    if (option !== 'custom') {
      setSelectedDate('');
    }
  };

  const activeTimeLabel = selectedDate
    ? formatShortDate(selectedDate)
    : TIME_OPTIONS.find((t) => t.value === timeFilter)?.label ?? 'Semua Waktu';

  const results = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const q = query.trim().toLowerCase();

    return [...items]
      .filter((item) => {
        if (q) {
          const matchesText =
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.shortNote.toLowerCase().includes(q) ||
            item.code.toLowerCase().includes(q);
          if (!matchesText) return false;
        }

        if (statusFilter === 'lost' && item.status !== 'lost') return false;
        if (statusFilter === 'returned' && item.status !== 'returned') return false;

        if (tierFilter !== 'all' && item.securityTier !== tierFilter) return false;

        if (categoryFilter !== 'Semua' && item.category !== categoryFilter) {
          return false;
        }

        if (selectedDate) {
          if (item.eventDate !== selectedDate) return false;
        } else if (timeFilter !== 'all') {
          const itemDate = new Date(`${item.eventDate}T00:00:00`);
          const diffDays = (startOfToday.getTime() - itemDate.getTime()) / (1000 * 60 * 60 * 24);
          if (timeFilter === 'today') {
            if (!isSameCalendarDay(itemDate, now)) return false;
          } else if (timeFilter === 'week') {
            if (diffDays < 0 || diffDays >= 7) return false;
          } else if (timeFilter === 'two_weeks') {
            if (diffDays < 0 || diffDays >= 14) return false;
          } else if (timeFilter === 'month') {
            if (diffDays < 0 || diffDays >= 30) return false;
          }
        }

        return true;
      })
      .sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
  }, [items, query, statusFilter, tierFilter, categoryFilter, timeFilter, selectedDate]);

  return (
    <div className="flex flex-1 flex-col bg-[#F4F7FB] pb-8 animate-fade-in">
      <PageHeader
        title="Cari Barang"
        subtitle="Gunakan kata kunci, kategori, status, & waktu"
        rightSlot={
          hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1D6FE8] hover:bg-[#DBEAFE] transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          ) : undefined
        }
      />

      <div className="mx-auto w-full max-w-5xl lg:max-w-7xl space-y-5 px-4 pt-4 md:px-6 lg:px-8 lg:pt-6">
        {/* Panel Filter Responsif */}
        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-5 shadow-card">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-[1fr_230px_250px]">
            {/* Search Input */}
            <div className="relative md:col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari barang di kampus..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D6FE8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D6FE8]/10 transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-600"
                  aria-label="Hapus kata kunci"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter Status (Semua / Hilang / Kembali) */}
            <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
              {[
                { value: 'all' as const, label: 'Semua' },
                { value: 'lost' as const, label: 'Hilang' },
                { value: 'returned' as const, label: 'Kembali' },
              ].map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition-all ${
                      active
                        ? 'bg-white text-[#1D6FE8] shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Filter Tier Keamanan (Semua Tier / Tier 1 / Tier 2) */}
            <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
              {[
                { value: 'all' as const, label: 'Semua Tier' },
                { value: 'tier_1' as const, label: 'Tier 1' },
                { value: 'tier_2' as const, label: 'Tier 2' },
              ].map((tab) => {
                const active = tierFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setTierFilter(tab.value)}
                    className={`rounded-lg py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2 Blok Filter Sejajar: Kategori & Filter Waktu + Tanggal */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-stretch">
            {/* Blok Kategori */}
            <div className="flex flex-col rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
              <div className="mb-2.5 flex min-h-[20px] items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Tag className="h-3.5 w-3.5 text-[#1D6FE8]" />
                  Kategori
                </span>
                {categoryFilter !== 'Semua' && (
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('Semua')}
                    className="text-[11px] font-semibold text-[#1D6FE8] hover:underline"
                  >
                    Reset kategori
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {ITEM_CATEGORIES.map((category) => {
                  const active = categoryFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setCategoryFilter(category)}
                      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#1D6FE8] text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-[#BFDBFE] hover:text-[#1D6FE8]'
                      }`}
                    >
                      <CategoryIcon category={category} className="h-3.5 w-3.5" />
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Blok Filter Waktu & Tanggal — TANPA filter/chip/badge lokasi di samping waktu */}
            <div className="flex flex-col rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
              <div className="mb-2.5 flex min-h-[20px] items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Clock className="h-3.5 w-3.5 text-[#1D6FE8]" />
                  Filter Waktu &amp; Tanggal
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {TIME_OPTIONS.map((opt) => {
                  const active = timeFilter === opt.value && !selectedDate;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleTimeOptionClick(opt.value)}
                      className={`inline-flex h-8 shrink-0 items-center rounded-full px-3 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/60">
                <DatePicker
                  value={selectedDate}
                  onChange={handleDateChange}
                  placeholder="Pilih tanggal laporan"
                  ariaLabel="Pilih tanggal laporan"
                  align="right"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Ringkasan Meta Hasil (Waktu saja, tanpa chip lokasi) */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs md:text-sm font-semibold text-slate-600">
            {results.length > 0 ? (
              <>
                Ditemukan <span className="font-bold text-slate-900">{results.length}</span> barang
              </>
            ) : (
              'Tidak ada hasil yang cocok'
            )}
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3 py-1 text-[11.5px] font-medium text-slate-600">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {activeTimeLabel}
          </span>
        </div>

        {/* Daftar Hasil atau State Hasil Kosong */}
        {results.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 md:gap-5">
            {results.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                compact
                actionLabel="Detail"
                onSelect={(it) => navigate({ name: 'detail', itemId: it.id, from: 'search' })}
              />
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-card animate-fade-in">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EFF6FF] text-[#1D6FE8]">
                <SearchX className="h-8 w-8" />
              </div>
              <h3 className="mt-3.5 text-base md:text-lg font-bold text-slate-900">
                Hasil Tidak Ditemukan
              </h3>
              <p className="mt-1 max-w-sm text-xs md:text-sm leading-relaxed text-slate-500">
                Coba ubah kata kunci, pilih kategori lain, atau sesuaikan tanggal di bawah ini.
              </p>
            </div>

            {/* Inline Filter Kategori & Kalender pada Empty State */}
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Pilih Kategori
                </p>
                <div className="flex flex-wrap gap-2">
                  {ITEM_CATEGORIES.map((category) => {
                    const active = categoryFilter === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setCategoryFilter(category)}
                        className={`inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11.5px] font-semibold transition-all ${
                          active
                            ? 'bg-[#1D6FE8] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                        }`}
                      >
                        <CategoryIcon category={category} className="h-3 w-3" />
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Pilih Tanggal
                </p>
                <DatePicker
                  value={selectedDate}
                  onChange={handleDateChange}
                  placeholder="Pilih tanggal"
                  ariaLabel="Pilih tanggal di hasil kosong"
                  align="right"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={resetFilters}
                className="flex w-full md:w-auto md:min-w-[220px] items-center justify-center gap-2 rounded-2xl bg-[#1D6FE8] px-6 py-3 text-xs md:text-sm font-bold text-white shadow-sm hover:bg-[#195EC9] active:scale-[0.98] transition-all"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Semua Filter
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
