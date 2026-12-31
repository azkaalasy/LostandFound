import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/layout/PageHeader';
import { ClaimStatusBadge } from '../components/ui/Badge';
import { formatRelativeTime, sanitizePhoneForWhatsApp } from '../utils/format';

const HANDOVER_CHECKLIST = [
  'Cocokkan barang dengan ciri khusus yang dikirim saat klaim',
  'Minta pemilik menunjukkan bukti tambahan (foto/KTM) bila perlu',
  'Serah-terima di area ramai kampus (Pos Satpam / Lobi)',
];

export function HandoverPage({ claimId }: { claimId: string }) {
  const {
    getClaimById,
    getItemById,
    goBack,
    navigate,
    showToast,
  } = useApp();

  const claim = getClaimById(claimId);
  const item = claim ? getItemById(claim.itemId) : undefined;

  const [checkedSteps, setCheckedSteps] = useState<boolean[]>([true, false, false]);

  if (!claim || !item) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
        <p className="text-sm font-bold text-slate-800">Data serah-terima tidak ditemukan</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'verification' })}
          className="mt-4 rounded-2xl bg-[#1D6FE8] px-4 py-2.5 text-xs font-bold text-white"
        >
          Kembali ke Verifikasi
        </button>
      </div>
    );
  }

  const contactPhone = claim.phone || item.reporterContact || '0812-0000-0000';
  const contactEmail = claim.email || item.reporterEmail || 'kontak@kampus.ac.id';
  const isReturned = claim.status === 'completed';

  const handleCopy = (label: string, value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    showToast(`${label} disalin: ${value}`, 'info');
  };

  const handleWhatsApp = () => {
    const waNumber = sanitizePhoneForWhatsApp(contactPhone);
    showToast(
      `Membuka WhatsApp placeholder untuk ${claim.claimantName} (${waNumber || contactPhone})`,
      'info'
    );
  };

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F4F7FB] pb-10 animate-fade-in">
      <PageHeader
        title="Kontak & Serah-Terima"
        subtitle="Koordinasi pengembalian barang"
        onBack={goBack}
      />

      <div className="mx-auto w-full max-w-5xl lg:max-w-7xl space-y-5 px-4 pt-4 md:px-6 lg:px-8 lg:pt-6">
        {/* Status Banner */}
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            isReturned
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-[#BFDBFE] bg-[#EFF6FF]'
          }`}
        >
          {isReturned ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1D6FE8]" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                className={`text-sm font-bold ${
                  isReturned ? 'text-emerald-900' : 'text-blue-900'
                }`}
              >
                {isReturned ? 'Status Akhir: Barang Kembali' : 'Verifikasi Disetujui'}
              </p>
              <ClaimStatusBadge status={claim.status} />
            </div>
            <p
              className={`mt-1 text-xs leading-relaxed ${
                isReturned ? 'text-emerald-700' : 'text-blue-800/85'
              }`}
            >
              {isReturned
                ? `Barang sudah dikembalikan kepada pemiliknya${
                    claim.completedAt
                      ? ` ${formatRelativeTime(claim.completedAt)}`
                      : ''
                  } dan status laporan otomatis diperbarui menjadi Kembali.`
                : 'Silakan hubungi kontak di bawah untuk menyepakati waktu & lokasi serah-terima di kampus.'}
            </p>
          </div>
        </div>

        {/* 2-Column Content on Desktop */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
          {/* Kolom Kiri: Barang & Detail Kontak */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-16 w-16 shrink-0 rounded-xl object-cover bg-slate-200"
              />
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold text-[#1D6FE8]">{item.code}</span>
                <p className="truncate text-sm md:text-base font-bold text-slate-900">
                  {item.title}
                </p>
                <p className="truncate text-xs text-slate-500">
                  Titik temu: {item.pickupPoint || item.location}
                </p>
              </div>
            </div>

            <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-5 shadow-card">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Detail Kontak Terverifikasi
              </h2>

              <div className="pt-1">
                <p className="text-base font-extrabold text-slate-900">{claim.claimantName}</p>
                <p className="text-xs text-slate-500">Pengklaim / Penerima Barang</p>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#1D6FE8]" />
                    <span className="truncate text-xs md:text-sm font-bold text-slate-800">
                      {contactPhone}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('Nomor', contactPhone)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-[#1D6FE8]"
                    aria-label="Salin nomor"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#1D6FE8]" />
                    <span className="truncate text-xs md:text-sm font-medium text-slate-700">
                      {contactEmail}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('Email', contactEmail)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-[#1D6FE8]"
                    aria-label="Salin email"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#1D6FE8]" />
                  <span className="text-xs md:text-sm font-medium text-slate-700">
                    {item.pickupPoint || item.location}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hubungi via WhatsApp
                </button>
              </div>
            </section>
          </div>

          {/* Kolom Kanan: Checklist & Status Akhir */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-5 shadow-card">
            <section className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Panduan Serah-Terima
              </h2>
              <div className="space-y-2.5">
                {HANDOVER_CHECKLIST.map((step, idx) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => !isReturned && toggleStep(idx)}
                    className="flex w-full items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-left hover:bg-slate-100/70 transition-colors"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                        isReturned || checkedSteps[idx]
                          ? 'border-[#1D6FE8] bg-[#1D6FE8] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {(isReturned || checkedSteps[idx]) && (
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      )}
                    </span>
                    <span className="text-xs md:text-[13px] leading-relaxed text-slate-700">
                      {step}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {isReturned ? (
              <div className="space-y-2">
                <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Catatan Penyelesaian
                </h2>
                <p className="rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                  {claim.handoverNote || 'Barang telah dikembalikan kepada pemilik.'}
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                <p className="text-xs font-bold text-emerald-900">
                  Status otomatis
                </p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-emerald-700">
                  Status barang akan berubah menjadi Kembali secara otomatis saat klaim disetujui.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white hover:bg-slate-800 transition-colors"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
