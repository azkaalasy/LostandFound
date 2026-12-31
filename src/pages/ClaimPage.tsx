import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/layout/PageHeader';
import { ItemStatusBadge, SecurityTierBadge } from '../components/ui/Badge';
import { ClaimPhotoMeta } from '../types';
import { compressImageToDataUrl } from '../utils/format';

interface ClaimErrors {
  claimantName?: string;
  phone?: string;
  uniqueTrait?: string;
  email?: string;
  selfiePhoto?: string;
  ktpPhoto?: string;
  agreed?: string;
}

export function ClaimPage({ itemId }: { itemId: string }) {
  const { getItemById, goBack, submitClaim, navigate, showToast } = useApp();
  const item = getItemById(itemId);

  const selfieInputRef = useRef<HTMLInputElement | null>(null);
  const ktpInputRef = useRef<HTMLInputElement | null>(null);

  const [claimantName, setClaimantName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [uniqueTrait, setUniqueTrait] = useState('');
  const [additionalNote, setAdditionalNote] = useState('');
  const [selfiePhoto, setSelfiePhoto] = useState<ClaimPhotoMeta | undefined>(undefined);
  const [ktpPhoto, setKtpPhoto] = useState<ClaimPhotoMeta | undefined>(undefined);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<ClaimErrors>({});
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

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

  const isTier1 = item.securityTier === 'tier_1';

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'selfie' | 'ktp'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa gambar (JPG, PNG, WebP).', 'error');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 6 MB.', 'error');
      return;
    }

    setIsProcessingPhoto(true);
    try {
      const previewUrl = await compressImageToDataUrl(file, 640, 0.72);
      const sizeKb = Math.max(1, Math.round((previewUrl.length * 0.75) / 1024));
      const meta: ClaimPhotoMeta = {
        fileName: file.name,
        sizeKb,
        uploadedAt: new Date().toISOString(),
        previewUrl,
      };
      if (target === 'selfie') {
        setSelfiePhoto(meta);
        setErrors((p) => ({ ...p, selfiePhoto: undefined }));
      } else {
        setKtpPhoto(meta);
        setErrors((p) => ({ ...p, ktpPhoto: undefined }));
      }
    } catch {
      showToast('Gagal memproses foto. Coba pilih foto lain.', 'error');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const validate = (): boolean => {
    const next: ClaimErrors = {};
    if (claimantName.trim().length < 3) {
      next.claimantName = 'Nama lengkap minimal 3 karakter.';
    }

    if (isTier1) {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 9) {
        next.phone = 'Nomor WhatsApp wajib diisi dengan benar (min. 9 digit).';
      }
      if (!selfiePhoto) {
        next.selfiePhoto = 'Foto wajah / selfie wajib diunggah untuk verifikasi Tier 1.';
      }
      if (!ktpPhoto) {
        next.ktpPhoto = 'Foto KTP wajib diunggah untuk verifikasi Tier 1.';
      }
    } else {
      if (uniqueTrait.trim().length < 10) {
        next.uniqueTrait = 'Jelaskan ciri khusus minimal 10 karakter agar mudah diverifikasi.';
      }
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Format email tidak valid.';
    }

    if (!agreed) {
      next.agreed = isTier1
        ? 'Centang persetujuan pencatatan keamanan sebelum mengirim.'
        : 'Centang pernyataan persetujuan sebelum mengirim.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessingPhoto) return;
    if (!validate()) {
      showToast('Lengkapi semua kolom wajib verifikasi terlebih dahulu.', 'error');
      return;
    }

    const claim = submitClaim({
      itemId: item.id,
      claimantName,
      uniqueTrait,
      phone,
      email,
      additionalNote,
      selfiePhoto: isTier1 ? selfiePhoto : undefined,
      ktpPhoto: isTier1 ? ktpPhoto : undefined,
      securityLogConsent: agreed,
    });

    showToast(`Klaim tercatat (${claim.ticketId})!`, 'success');
    navigate({ name: 'claim-success', claimId: claim.id });
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F4F7FB] pb-10 animate-fade-in">
      <PageHeader
        title={isTier1 ? 'Verifikasi Klaim Tier 1' : 'Ajukan Klaim'}
        subtitle={
          isTier1
            ? 'Verifikasi ketat untuk barang bernilai/kritis'
            : 'Verifikasi kepemilikan barang standar'
        }
        onBack={goBack}
      />

      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-5xl lg:max-w-7xl px-4 pt-4 md:px-6 lg:px-8 lg:pt-6"
        noValidate
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.85fr_1.35fr] lg:items-start">
          {/* Kolom Kiri: Ringkasan Barang + Info Tier */}
          <aside className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-5 shadow-card lg:sticky lg:top-24">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Barang yang Diklaim
            </p>
            <div className="flex items-center gap-3 lg:flex-col lg:items-stretch">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100 lg:h-auto lg:w-full lg:aspect-[16/10]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <ItemStatusBadge status={item.status} />
                  <SecurityTierBadge tier={item.securityTier} />
                </div>
                <p className="mt-2 text-sm md:text-base font-bold text-slate-900 line-clamp-2">
                  {item.title}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-[#1D6FE8]" />
                  {item.location}
                </p>
              </div>
            </div>

            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                isTier1
                  ? 'border-indigo-200 bg-indigo-50/70'
                  : 'border-[#DBEAFE] bg-[#EFF6FF]'
              }`}
            >
              {isTier1 ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D6FE8]" />
              )}
              <div className="text-[11.5px] leading-relaxed text-slate-700">
                <p className="font-bold text-slate-900">
                  {isTier1 ? 'Prosedur Keamanan Tier 1' : 'Prosedur Klaim Tier 2'}
                </p>
                <p className="mt-0.5">
                  {isTier1
                    ? 'Kategori Elektronik, Dompet, dan Kunci memerlukan pencatatan identitas (Nama, No. WA, Selfie, & KTP). Data demo hanya tersimpan lokal di browser Anda.'
                    : 'Kategori Kartu dan Lainnya menggunakan verifikasi ringan berupa ciri khusus barang.'}
                </p>
              </div>
            </div>
          </aside>

          {/* Kolom Kanan: Form Verifikasi */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-6 shadow-card">
            {/* Nama Lengkap */}
            <div>
              <label htmlFor="claim-name" className="mb-1.5 block text-xs font-bold text-slate-800">
                Nama Lengkap <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="claim-name"
                  type="text"
                  value={claimantName}
                  onChange={(e) => {
                    setClaimantName(e.target.value);
                    if (errors.claimantName) setErrors((p) => ({ ...p, claimantName: undefined }));
                  }}
                  placeholder="Contoh: Dinda Maharani"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all ${
                    errors.claimantName
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/10'
                      : 'border-slate-200 bg-white focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/10'
                  }`}
                />
              </div>
              {errors.claimantName && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.claimantName}</p>
              )}
            </div>

            {/* Nomor WhatsApp & Email */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <label htmlFor="claim-wa" className="mb-1.5 block text-xs font-bold text-slate-800">
                  Nomor WhatsApp{' '}
                  {isTier1 ? (
                    <span className="text-rose-500">*</span>
                  ) : (
                    <span className="font-normal text-slate-400">(opsional)</span>
                  )}
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="claim-wa"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                    }}
                    placeholder="Contoh: 0812-3456-7890"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 ${
                      errors.phone
                        ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 bg-white focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/10'
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="claim-email" className="mb-1.5 block text-xs font-bold text-slate-800">
                  Email <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="claim-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="nama@kampus.ac.id"
                    className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 ${
                      errors.email
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10'
                        : 'border-slate-200 focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/10'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.email}</p>
                )}
              </div>
            </div>

            {/* Upload Wajib Tier 1: Foto Wajah / Selfie & Foto KTP */}
            {isTier1 && (
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 sm:grid-cols-2">
                {/* Foto Wajah / Selfie */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-slate-800">
                    Foto Wajah / Selfie <span className="text-rose-500">*</span>
                  </p>
                  <input
                    ref={selfieInputRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={(e) => handlePhotoUpload(e, 'selfie')}
                    className="hidden"
                  />

                  {selfiePhoto?.previewUrl ? (
                    <div className="relative overflow-hidden rounded-xl border border-indigo-200 bg-white">
                      <img
                        src={selfiePhoto.previewUrl}
                        alt="Preview foto wajah"
                        className="h-36 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] text-slate-600">
                        <span className="truncate font-medium">{selfiePhoto.fileName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelfiePhoto(undefined);
                            if (selfieInputRef.current) selfieInputRef.current.value = '';
                          }}
                          className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                          aria-label="Hapus foto selfie"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => selfieInputRef.current?.click()}
                      className={`flex h-36 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white px-3 text-center transition-all ${
                        errors.selfiePhoto
                          ? 'border-rose-300 bg-rose-50/40'
                          : 'border-indigo-200 hover:border-[#1D6FE8] hover:bg-[#EFF6FF]/40'
                      }`}
                    >
                      <Camera className="h-6 w-6 text-[#1D6FE8]" />
                      <span className="mt-2 text-xs font-bold text-slate-800">
                        Upload Foto Selfie
                      </span>
                      <span className="mt-0.5 text-[10.5px] text-slate-500">
                        Wajah terlihat jelas
                      </span>
                    </button>
                  )}
                  {errors.selfiePhoto && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">
                      {errors.selfiePhoto}
                    </p>
                  )}
                </div>

                {/* Foto KTP */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-slate-800">
                    Foto KTP <span className="text-rose-500">*</span>
                  </p>
                  <input
                    ref={ktpInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'ktp')}
                    className="hidden"
                  />

                  {ktpPhoto?.previewUrl ? (
                    <div className="relative overflow-hidden rounded-xl border border-indigo-200 bg-white">
                      <img
                        src={ktpPhoto.previewUrl}
                        alt="Preview foto KTP"
                        className="h-36 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] text-slate-600">
                        <span className="truncate font-medium">{ktpPhoto.fileName}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setKtpPhoto(undefined);
                            if (ktpInputRef.current) ktpInputRef.current.value = '';
                          }}
                          className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                          aria-label="Hapus foto KTP"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => ktpInputRef.current?.click()}
                      className={`flex h-36 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white px-3 text-center transition-all ${
                        errors.ktpPhoto
                          ? 'border-rose-300 bg-rose-50/40'
                          : 'border-indigo-200 hover:border-[#1D6FE8] hover:bg-[#EFF6FF]/40'
                      }`}
                    >
                      <CreditCard className="h-6 w-6 text-[#1D6FE8]" />
                      <span className="mt-2 text-xs font-bold text-slate-800">
                        Upload Foto KTP
                      </span>
                      <span className="mt-0.5 text-[10.5px] text-slate-500">
                        Tersimpan lokal untuk verifikasi
                      </span>
                    </button>
                  )}
                  {errors.ktpPhoto && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">
                      {errors.ktpPhoto}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Ciri Khusus Barang */}
            <div>
              <label htmlFor="claim-trait" className="mb-1.5 block text-xs font-bold text-slate-800">
                Ciri Khusus Barang{' '}
                {isTier1 ? (
                  <span className="font-normal text-slate-400">(opsional)</span>
                ) : (
                  <span className="text-rose-500">*</span>
                )}
              </label>
              <textarea
                id="claim-trait"
                rows={3}
                value={uniqueTrait}
                onChange={(e) => {
                  setUniqueTrait(e.target.value);
                  if (errors.uniqueTrait) setErrors((p) => ({ ...p, uniqueTrait: undefined }));
                }}
                placeholder="Sebutkan bukti kepemilikan seperti goresan, stiker, isi di dalam, nama Bluetooth, atau ciri khas lainnya."
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all resize-none ${
                  errors.uniqueTrait
                    ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/10'
                    : 'border-slate-200 bg-white focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/10'
                }`}
              />
              {errors.uniqueTrait && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.uniqueTrait}</p>
              )}
            </div>

            {/* Catatan Tambahan */}
            <div>
              <label htmlFor="claim-note" className="mb-1.5 block text-xs font-bold text-slate-800">
                Catatan Tambahan <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                id="claim-note"
                type="text"
                value={additionalNote}
                onChange={(e) => setAdditionalNote(e.target.value)}
                placeholder="Contoh: Bisa ketemuan di Perpustakaan pukul 13.00"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D6FE8] focus:outline-none focus:ring-4 focus:ring-[#1D6FE8]/10"
              />
            </div>

            {/* Checkbox Persetujuan */}
            <div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 hover:border-[#BFDBFE] transition-colors">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={agreed}
                  onClick={() => {
                    setAgreed((v) => !v);
                    if (errors.agreed) setErrors((p) => ({ ...p, agreed: undefined }));
                  }}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                    agreed
                      ? 'border-[#1D6FE8] bg-[#1D6FE8] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {agreed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </button>
                <span className="text-xs leading-relaxed text-slate-600">
                  {isTier1
                    ? 'Saya menyetujui pencatatan identitas keamanan (Nama, No. WhatsApp, Foto Wajah, dan Foto KTP) secara lokal untuk keperluan verifikasi klaim Tier 1, dan menyatakan barang ini benar milik saya.'
                    : 'Saya menyatakan dengan jujur bahwa barang ini adalah milik saya dan bersedia menunjukkan bukti tambahan saat serah-terima di kampus.'}
                </span>
              </label>
              {errors.agreed && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.agreed}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isProcessingPhoto}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D6FE8] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#195EC9] disabled:opacity-60 active:scale-[0.99] transition-all"
            >
              <ShieldCheck className="h-4 w-4" />
              {isProcessingPhoto
                ? 'Memproses foto...'
                : isTier1
                ? 'Kirim Verifikasi Tier 1'
                : 'Kirim Pengajuan Klaim'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
