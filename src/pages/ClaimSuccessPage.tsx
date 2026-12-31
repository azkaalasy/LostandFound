import { CheckCircle2, Copy, Home, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ClaimStatusBadge, SecurityTierBadge } from '../components/ui/Badge';
import { formatRelativeTime } from '../utils/format';

export function ClaimSuccessPage({ claimId }: { claimId: string }) {
  const { getClaimById, getItemById, navigate, showToast } = useApp();
  const claim = getClaimById(claimId);
  const item = claim ? getItemById(claim.itemId) : undefined;

  const handleCopyTicket = () => {
    if (!claim) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(claim.ticketId).catch(() => {});
    }
    showToast(`Nomor tiket disalin: ${claim.ticketId}`, 'info');
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 animate-scale-in">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 md:p-8 text-center shadow-card">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D6FE8] ring-8 ring-blue-50/70">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900">
          Klaim Tercatat
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {claim?.tier === 'tier_1'
            ? 'Data verifikasi ketat Tier 1 telah dicatat ke log keamanan lokal. Pantau statusnya di halaman Verifikasi.'
            : 'Permintaan verifikasi Anda telah tercatat. Pantau statusnya melalui halaman Verifikasi.'}
        </p>

        {claim && (
          <div className="mt-6 w-full space-y-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-left">
            {/* Nomor Tiket & Status */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
              <button
                type="button"
                onClick={handleCopyTicket}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#1D6FE8] ring-1 ring-slate-200 hover:bg-[#EFF6FF]"
                title="Salin nomor tiket"
              >
                {claim.ticketId}
                <Copy className="h-3 w-3" />
              </button>
              <ClaimStatusBadge status={claim.status} />
            </div>

            <div className="flex items-center justify-between gap-2">
              <SecurityTierBadge tier={claim.tier} />
              <span className="text-[11px] font-medium text-slate-500">
                {formatRelativeTime(claim.createdAt)}
              </span>
            </div>

            {item && (
              <div className="flex items-center gap-3 pt-1">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover bg-slate-200"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="text-[11px] text-slate-500">{item.location}</p>
                </div>
              </div>
            )}

            {claim.tier === 'tier_1' && (
              <div className="flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2.5">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  ✓ Nama &amp; WA Tercatat
                </span>
                {claim.selfiePhoto && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    ✓ Foto Wajah Terunggah
                  </span>
                )}
                {claim.ktpPhoto && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    ✓ Foto KTP Terunggah
                  </span>
                )}
              </div>
            )}

            {claim.uniqueTrait && (
              <div className="border-t border-slate-200/70 pt-2.5 text-xs">
                <p className="font-semibold text-slate-700">Keterangan:</p>
                <p className="mt-1 leading-relaxed text-slate-600">{claim.uniqueTrait}</p>
              </div>
            )}
          </div>
        )}

        <div className="mt-7 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={() =>
              navigate({ name: 'verification', verifSubTab: 'incoming' })
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D6FE8] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#195EC9] transition-colors"
          >
            <ShieldCheck className="h-4 w-4" />
            Buka Verifikasi
          </button>

          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Home className="h-4 w-4" />
            Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}
