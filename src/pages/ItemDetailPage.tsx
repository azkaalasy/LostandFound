import {
  Calendar,
  CheckCircle2,
  Hash,
  MapPin,
  Share2,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemStatusBadge, SecurityTierBadge } from '../components/ui/Badge';
import { CategoryIcon } from '../components/items/CategoryIcon';
import { PageHeader } from '../components/layout/PageHeader';
import { formatLongDate, formatRelativeTime } from '../utils/format';

export function ItemDetailPage({ itemId }: { itemId: string }) {
  const { getItemById, goBack, navigate, claims, showToast } = useApp();
  const item = getItemById(itemId);

  if (!item) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <p className="text-sm font-bold text-slate-800">Barang tidak ditemukan</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="mt-4 rounded-2xl bg-[#1D6FE8] px-4 py-2.5 text-xs font-bold text-white"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const relatedClaim = claims.find(
    (c) => c.itemId === item.id && (c.status === 'approved' || c.status === 'completed')
  );

  const handleShare = () => {
    const shareText = `${item.title} (${item.code}) - Lost & Found Kampus`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast('Ringkasan laporan disalin ke clipboard.', 'info');
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F4F7FB] animate-fade-in">
      {/* Desktop/Tablet header */}
      <div className="hidden lg:block">
        <PageHeader
          title="Detail Barang"
          subtitle={`${item.code} · Dilaporkan ${formatRelativeTime(item.reportedAt)}`}
          onBack={goBack}
          rightSlot={
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#BFDBFE] hover:text-[#1D6FE8] transition-colors"
            >
              <Share2 className="h-3.5 w-3.5" />
              Bagikan
            </button>
          }
        />
      </div>

      {/* Mobile/Tablet Hero Image Header */}
      <div className="relative lg:hidden aspect-[4/3] sm:aspect-[16/9] w-full bg-slate-200">
        <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-slate-900/45 to-transparent" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 pt-safe">
          <button
            type="button"
            onClick={goBack}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-sm backdrop-blur-md hover:bg-white active:scale-95 transition-all"
            aria-label="Kembali"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-sm backdrop-blur-md hover:bg-white active:scale-95 transition-all"
            aria-label="Bagikan laporan"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>

        <div className="absolute bottom-3 left-4 flex flex-wrap items-center gap-2 pr-4">
          <ItemStatusBadge status={item.status} size="md" />
          <SecurityTierBadge tier={item.securityTier} />
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm">
            <CategoryIcon category={item.category} className="h-3.5 w-3.5 text-[#1D6FE8]" />
            {item.category}
          </span>
        </div>
      </div>

      {/* Main Content (1 kolom mobile/tablet, 2 kolom desktop) */}
      <div className="mx-auto w-full max-w-5xl lg:max-w-7xl flex-1 px-4 pb-28 pt-4 md:px-6 lg:px-8 lg:py-8 lg:pb-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr] lg:items-start">
          {/* Desktop Image Column */}
          <div className="hidden lg:block sticky top-24">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-3 shadow-card">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 pr-4">
                  <ItemStatusBadge status={item.status} size="md" />
                  <SecurityTierBadge tier={item.securityTier} />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm">
                    <CategoryIcon category={item.category} className="h-3.5 w-3.5 text-[#1D6FE8]" />
                    {item.category}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Info & Action Column */}
          <div className="space-y-5 rounded-3xl lg:border lg:border-slate-200/80 lg:bg-white lg:p-7 lg:shadow-card">
            <div>
              <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-400">
                <Hash className="h-3.5 w-3.5" />
                <span>{item.code}</span>
                <span>•</span>
                <span>{formatRelativeTime(item.reportedAt)}</span>
              </div>
              <h1 className="mt-1.5 text-xl md:text-2xl font-extrabold leading-snug tracking-tight text-slate-900">
                {item.title}
              </h1>
              <p className="mt-1 text-xs md:text-sm font-medium text-slate-500">
                {item.shortNote}
              </p>
            </div>

            {item.status === 'returned' && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs font-bold text-emerald-900">
                    Barang Sudah Dikembalikan
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-700">
                    Proses verifikasi dan serah-terima untuk barang ini telah selesai.
                  </p>
                </div>
              </div>
            )}

            {/* Info Cards */}
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/70 bg-white lg:bg-slate-50/80 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D6FE8]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                    {item.type === 'found' ? 'Lokasi Ditemukan' : 'Perkiraan Lokasi Hilang'}
                  </p>
                  <p className="text-xs md:text-sm font-bold text-slate-800">{item.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D6FE8]">
                  <Calendar className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                    Tanggal &amp; Waktu
                  </p>
                  <p className="text-xs md:text-sm font-bold text-slate-800">
                    {formatLongDate(item.eventDate)} • {item.eventTime} WIB
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D6FE8]">
                  <User className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                    Pelapor (Tanpa Akun)
                  </p>
                  <p className="text-xs md:text-sm font-bold text-slate-800">{item.reporterName}</p>
                  <p className="text-[11.5px] text-slate-500">
                    Titik serah-terima: {item.pickupPoint || item.location}
                  </p>
                </div>
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <h2 className="text-sm font-bold text-slate-900">Deskripsi &amp; Kronologi</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>

            {/* Catatan keamanan */}
            <div
              className={`flex items-start gap-2.5 rounded-2xl border p-3.5 ${
                item.securityTier === 'tier_1'
                  ? 'border-indigo-200 bg-indigo-50/70'
                  : 'border-[#DBEAFE] bg-[#EFF6FF]'
              }`}
            >
              <ShieldCheck
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  item.securityTier === 'tier_1' ? 'text-indigo-600' : 'text-[#1D6FE8]'
                }`}
              />
              <p
                className={`text-xs leading-relaxed ${
                  item.securityTier === 'tier_1' ? 'text-indigo-950' : 'text-blue-900'
                }`}
              >
                {item.securityTier === 'tier_1'
                  ? 'Barang ini masuk kategori Tier 1 (Kritis). Klaim kepemilikan memerlukan Verifikasi Ketat: nama lengkap, no. WhatsApp, foto wajah/selfie, foto KTP, serta persetujuan pencatatan keamanan.'
                  : 'Barang ini masuk kategori Tier 2 (Standar). Ajukan klaim dengan menyebutkan ciri khusus agar pelapor dapat memverifikasi kepemilikan Anda.'}
              </p>
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:block pt-2">
              {item.status === 'returned' ? (
                <div className="flex gap-3">
                  {relatedClaim && (
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'handover', claimId: relatedClaim.id })}
                      className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      Lihat Riwayat
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'search' })}
                    className="flex-1 rounded-2xl bg-[#1D6FE8] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#195EC9] transition-colors"
                  >
                    Cari Barang Lain
                  </button>
                </div>
              ) : (
                <div className="flex">
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'claim', itemId: item.id })}
                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#1D6FE8] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#195EC9] active:scale-[0.99] transition-all"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Ini Milik Saya
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile/Tablet Sticky Bottom CTA */}
      <div className="sticky bottom-0 z-20 w-full border-t border-slate-200/80 bg-white/95 backdrop-blur-md pb-safe lg:hidden">
        <div className="mx-auto max-w-5xl px-4 py-3.5 md:px-6">
          {item.status === 'returned' ? (
            <div className="flex gap-2.5">
              {relatedClaim && (
                <button
                  type="button"
                  onClick={() => navigate({ name: 'handover', claimId: relatedClaim.id })}
                  className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Lihat Riwayat
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate({ name: 'search' })}
                className="flex-1 rounded-2xl bg-[#1D6FE8] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#195EC9] transition-colors"
              >
                Cari Barang Lain
              </button>
            </div>
          ) : (
            <div className="flex">
              <button
                type="button"
                onClick={() => navigate({ name: 'claim', itemId: item.id })}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#1D6FE8] px-4 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#195EC9] active:scale-[0.98] transition-all"
              >
                <ShieldCheck className="h-4 w-4" />
                Ini Milik Saya
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
