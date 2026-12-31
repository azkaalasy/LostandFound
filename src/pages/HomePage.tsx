import { useMemo } from 'react';
import { Bell, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemStatus } from '../types';
import { SecurityTierBadge } from '../components/ui/Badge';
import { formatRelativeTime, getItemStatusLabel } from '../utils/format';

const STATUS_PILL_STYLES: Record<ItemStatus, string> = {
  lost: 'bg-[#FEE2E2] text-[#DC2626]',
  returned: 'bg-[#DCFCE7] text-[#15803D]',
};

export function HomePage() {
  const {
    items,
    navigate,
    pendingVerificationsCount,
  } = useApp();

  const stats = useMemo(() => {
    const lost = items.filter((i) => i.status === 'lost').length;
    const returned = items.filter((i) => i.status === 'returned').length;
    return { lost, returned };
  }, [items]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const aFeatured = a.id === 'item-wallet' ? 2 : a.id === 'item-airpods' ? 1 : 0;
      const bFeatured = b.id === 'item-wallet' ? 2 : b.id === 'item-airpods' ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;
      return new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime();
    });
  }, [items]);

  return (
    <div className="flex flex-1 flex-col bg-[#F4F7FB] pb-8 animate-fade-in">
      {/* Header Biru Full-Width — tanpa search bar */}
      <header className="sticky top-0 z-20 w-full rounded-b-[20px] lg:rounded-none bg-[#1D6FE8] text-white shadow-sm pt-safe">
        <div className="mx-auto flex w-full max-w-5xl lg:max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6 lg:px-8 lg:py-5">
          <div className="min-w-0">
            <h1 className="text-[22px] md:text-[24px] lg:text-[26px] font-extrabold leading-tight tracking-tight text-white">
              Beranda
            </h1>
            <p className="mt-0.5 text-[12.5px] md:text-[13.5px] text-white/90">
              Lost &amp; Found Kampus · Mari saling membantu.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                navigate({ name: 'verification', verifSubTab: 'incoming' })
              }
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-95 transition-all"
              aria-label="Notifikasi verifikasi masuk"
              title="Verifikasi permintaan masuk"
            >
              <Bell className="h-[21px] w-[21px]" strokeWidth={1.9} />
              {pendingVerificationsCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-400 ring-2 ring-[#1D6FE8]" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl lg:max-w-7xl space-y-4 px-4 pt-4 md:px-6 lg:px-8 lg:pt-5">
        {/* 2 Kartu Ringkasan Status: Barang Hilang & Barang Kembali */}
        <section
          aria-label="Ringkasan status barang"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4"
        >
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-card">
            <div>
              <p className="text-xs font-semibold text-slate-500">Barang Hilang</p>
              <p className="mt-0.5 text-2xl font-extrabold text-slate-900">{stats.lost}</p>
            </div>
            <span className="rounded-full bg-[#FEE2E2] px-3 py-1 text-xs font-semibold text-[#DC2626]">
              Hilang
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-card">
            <div>
              <p className="text-xs font-semibold text-slate-500">Barang Kembali</p>
              <p className="mt-0.5 text-2xl font-extrabold text-slate-900">{stats.returned}</p>
            </div>
            <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-semibold text-[#15803D]">
              Kembali
            </span>
          </div>
        </section>

        {/* Daftar Laporan Responsif (1 kolom HP, 2 kolom tablet, 3 kolom desktop) */}
        <section>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[16px] lg:text-[18px] font-bold tracking-tight text-slate-900">
              Terbaru di kampus
            </h2>
            <span className="text-[12.5px] font-medium text-slate-500">
              {sortedItems.length} laporan terbaru
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {sortedItems.map((item) => {
              const isReturned = item.status === 'returned';

              return (
                <article
                  key={item.id}
                  onClick={() =>
                    navigate({ name: 'detail', itemId: item.id, from: 'home' })
                  }
                  className="group flex h-full cursor-pointer flex-col rounded-[20px] border border-slate-200/80 bg-white p-4 shadow-card transition-all duration-200 hover:border-[#BFDBFE] hover:shadow-card-hover active:scale-[0.99]"
                >
                  {/* Header Kartu: Nama Pelapor & Badge Status */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="truncate text-[13.5px] font-semibold text-slate-800">
                      {item.reporterName}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                        STATUS_PILL_STYLES[item.status]
                      }`}
                    >
                      {getItemStatusLabel(item.status)}
                    </span>
                  </div>

                  {/* Foto Barang (rasio konsisten di semua ukuran layar) */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-slate-100">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    {item.securityTier === 'tier_1' && (
                      <div className="absolute bottom-2.5 left-2.5">
                        <SecurityTierBadge tier={item.securityTier} />
                      </div>
                    )}
                  </div>

                  {/* Judul & Lokasi + Waktu */}
                  <div className="flex flex-1 flex-col pt-3.5">
                    <h3 className="text-[16px] font-bold leading-snug text-slate-900 line-clamp-1">
                      {item.title}
                    </h3>

                    <div className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-slate-500">
                      <MapPin className="h-4 w-4 shrink-0 text-[#1D6FE8]" strokeWidth={2} />
                      <span className="truncate">
                        {item.location} · {formatRelativeTime(item.reportedAt)}
                      </span>
                    </div>

                    {/* Tombol CTA seragam: Ini Milik Saya */}
                    <div className="mt-auto pt-4">
                      {!isReturned ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate({ name: 'claim', itemId: item.id });
                          }}
                          className="w-full rounded-[12px] bg-[#1D6FE8] py-3 text-center text-[13.5px] font-semibold text-white shadow-sm hover:bg-[#195EC9] active:scale-[0.99] transition-all"
                        >
                          Ini Milik Saya
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate({ name: 'detail', itemId: item.id, from: 'home' });
                          }}
                          className="w-full rounded-[12px] border border-slate-200 bg-slate-50 py-3 text-center text-[13px] font-semibold text-slate-700 hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1D6FE8] transition-all"
                        >
                          Lihat Detail
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
