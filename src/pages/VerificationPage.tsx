import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Handshake,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/layout/PageHeader';
import { ClaimStatusBadge, SecurityTierBadge } from '../components/ui/Badge';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { formatRelativeTime } from '../utils/format';

interface VerificationPageProps {
  initialVerifSubTab?: 'incoming' | 'history';
}

export function VerificationPage({ initialVerifSubTab = 'incoming' }: VerificationPageProps) {
  const {
    claims,
    getItemById,
    pendingVerificationsCount,
    navigate,
    decideClaim,
  } = useApp();

  const [verifSubTab, setVerifSubTab] = useState<'incoming' | 'history'>(initialVerifSubTab);
  const [pendingDecision, setPendingDecision] = useState<{
    claimId: string;
    decision: 'approved' | 'rejected';
    claimantName: string;
  } | null>(null);

  const incomingClaims = useMemo(
    () =>
      claims
        .filter((c) => c.status === 'pending')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [claims]
  );

  const historyClaims = useMemo(
    () =>
      claims
        .filter((c) => c.status !== 'pending')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [claims]
  );

  const displayedClaims = verifSubTab === 'incoming' ? incomingClaims : historyClaims;

  return (
    <div className="flex flex-1 flex-col bg-[#F4F7FB] pb-6 lg:pb-8 animate-fade-in">
      <PageHeader
        title="Verifikasi"
        subtitle="Permintaan masuk & riwayat verifikasi"
      />

      <div className="mx-auto flex w-full max-w-5xl lg:max-w-7xl flex-1 flex-col gap-4 px-4 pt-4 md:px-6 lg:px-8">
        {/* Sub-tab Permintaan Masuk / Riwayat */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setVerifSubTab('incoming')}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${verifSubTab === 'incoming'
                ? 'bg-[#1D6FE8] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
          >
            Permintaan Masuk ({incomingClaims.length})
          </button>
          <button
            type="button"
            onClick={() => setVerifSubTab('history')}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${verifSubTab === 'history'
                ? 'bg-[#1D6FE8] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
          >
            Riwayat ({historyClaims.length})
          </button>
          {pendingVerificationsCount > 0 && verifSubTab === 'incoming' && (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200/80">
              <Clock className="h-3 w-3" />
              {pendingVerificationsCount} menunggu ditinjau
            </span>
          )}
        </div>

        {displayedClaims.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D6FE8]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-bold text-slate-800">
              {verifSubTab === 'incoming'
                ? 'Tidak ada permintaan menunggu'
                : 'Belum ada riwayat verifikasi'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {verifSubTab === 'incoming'
                ? 'Semua klaim sudah ditinjau.'
                : 'Klaim yang disetujui, ditolak, atau selesai akan muncul di sini.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {displayedClaims.map((claim) => {
              const item = getItemById(claim.itemId);
              return (
                <article
                  key={claim.id}
                  className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      {item && (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          onClick={() =>
                            navigate({ name: 'detail', itemId: item.id, from: 'home' })
                          }
                          className="h-16 w-16 shrink-0 cursor-pointer rounded-xl object-cover bg-slate-100"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="truncate text-sm font-bold text-slate-900">
                                {claim.claimantName}
                              </p>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                                {claim.ticketId}
                              </span>
                            </div>
                            <p className="truncate text-xs font-medium text-[#1D6FE8]">
                              {item?.title ?? 'Barang Kampus'}
                            </p>
                          </div>
                          <ClaimStatusBadge status={claim.status} />
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <SecurityTierBadge tier={claim.tier} />
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock className="h-3 w-3" />
                            {formatRelativeTime(claim.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {claim.tier === 'tier_1' && (
                      <div className="mt-3 space-y-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-indigo-950">
                            Log Identitas Tier 1
                          </span>
                          {claim.phone && (
                            <span className="font-semibold text-indigo-700">
                              WA: {claim.phone}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            ✓ Foto Wajah {claim.selfiePhoto ? `(${claim.selfiePhoto.sizeKb} KB)` : 'Tercatat'}
                          </span>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            ✓ Foto KTP {claim.ktpPhoto ? `(${claim.ktpPhoto.sizeKb} KB)` : 'Tercatat'}
                          </span>
                        </div>

                        {(claim.selfiePhoto?.previewUrl || claim.ktpPhoto?.previewUrl) && (
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            {claim.selfiePhoto?.previewUrl && (
                              <div className="overflow-hidden rounded-lg border border-indigo-200 bg-white">
                                <img
                                  src={claim.selfiePhoto.previewUrl}
                                  alt="Foto wajah pengklaim"
                                  className="h-20 w-full object-cover"
                                />
                                <p className="px-2 py-1 text-[10px] font-semibold text-slate-600">
                                  Selfie
                                </p>
                              </div>
                            )}
                            {claim.ktpPhoto?.previewUrl && (
                              <div className="overflow-hidden rounded-lg border border-indigo-200 bg-white">
                                <img
                                  src={claim.ktpPhoto.previewUrl}
                                  alt="Foto KTP pengklaim"
                                  className="h-20 w-full object-cover"
                                />
                                <p className="px-2 py-1 text-[10px] font-semibold text-slate-600">
                                  KTP
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                      <span className="font-bold text-slate-900">Keterangan: </span>
                      {claim.uniqueTrait}
                    </div>

                    {(claim.email || claim.phone) && (
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        {claim.phone && <span>WA: {claim.phone}</span>}
                        {claim.email && <span>Email: {claim.email}</span>}
                      </div>
                    )}
                  </div>

                  <div className="mt-3.5 pt-1">
                    {claim.status === 'pending' && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDecision({
                              claimId: claim.id,
                              decision: 'rejected',
                              claimantName: claim.claimantName,
                            })
                          }
                          className="flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 transition-colors"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Tolak
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDecision({
                              claimId: claim.id,
                              decision: 'approved',
                              claimantName: claim.claimantName,
                            })
                          }
                          className="flex items-center justify-center gap-1 rounded-xl bg-[#1D6FE8] py-2 text-xs font-bold text-white hover:bg-[#195EC9] transition-colors"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Setujui
                        </button>
                      </div>
                    )}

                    {(claim.status === 'approved' || claim.status === 'completed') && (
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'handover', claimId: claim.id })}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#EFF6FF] py-2.5 text-xs font-bold text-[#1D6FE8] hover:bg-[#DBEAFE] transition-colors"
                      >
                        <Handshake className="h-3.5 w-3.5" />
                        {claim.status === 'completed'
                          ? 'Detail Serah-Terima'
                          : 'Kontak & Serah-Terima'}
                      </button>
                    )}

                    {claim.status === 'rejected' && (
                      <p className="text-[11px] text-slate-500">
                        Klaim ditolak. Barang kembali tersedia untuk diklaim.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        open={pendingDecision !== null}
        title={
          pendingDecision?.decision === 'approved'
            ? 'Setujui Klaim Kepemilikan?'
            : 'Tolak Permintaan Klaim?'
        }
        description={
          pendingDecision?.decision === 'approved'
            ? `Apakah ciri khusus dari ${pendingDecision?.claimantName} sudah sesuai? Setelah disetujui, status barang otomatis menjadi Kembali dan detail kontak & serah-terima akan dibuka.`
            : `Tolak permintaan verifikasi dari ${pendingDecision?.claimantName}? Barang akan tetap berstatus Hilang agar pemilik sebenarnya dapat mengajukan klaim.`
        }
        confirmLabel={
          pendingDecision?.decision === 'approved' ? 'Ya, Setujui' : 'Ya, Tolak'
        }
        variant={pendingDecision?.decision === 'approved' ? 'primary' : 'danger'}
        onCancel={() => setPendingDecision(null)}
        onConfirm={() => {
          if (pendingDecision) {
            decideClaim(pendingDecision.claimId, pendingDecision.decision);
          }
          setPendingDecision(null);
        }}
      />
    </div>
  );
}