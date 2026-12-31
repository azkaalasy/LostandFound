import React, { useRef, useState } from 'react';
import {
  Camera,
  Clock,
  ImagePlus,
  MapPin,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FORM_CATEGORIES } from '../data/mockItems';
import { ItemCategory, ItemReportType } from '../types';
import { PageHeader } from '../components/layout/PageHeader';
import { CategoryIcon } from '../components/items/CategoryIcon';
import { DatePicker } from '../components/ui/DatePicker';
import { getTimeInputValue, toDateInputValue } from '../utils/format';

interface FormErrors {
  title?: string;
  description?: string;
  location?: string;
  eventDate?: string;
  reporterName?: string;
  reporterContact?: string;
}

export function ReportPage({ initialType }: { initialType?: ItemReportType }) {
  const { addReport, navigate, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [type, setType] = useState<ItemReportType>(initialType ?? 'found');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Elektronik');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [eventDate, setEventDate] = useState(() => toDateInputValue(new Date()));
  const [eventTime, setEventTime] = useState(() => getTimeInputValue(new Date()));
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa gambar (JPG/PNG/WebP).', 'error');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      showToast('Ukuran foto maksimal 4 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (title.trim().length < 3) nextErrors.title = 'Nama barang minimal 3 karakter.';
    if (description.trim().length < 10)
      nextErrors.description = 'Ceritakan kronologi singkat minimal 10 karakter.';
    if (location.trim().length < 3) nextErrors.location = 'Lokasi wajib diisi.';
    if (!eventDate) nextErrors.eventDate = 'Pilih tanggal kejadian.';
    if (reporterName.trim().length < 2) nextErrors.reporterName = 'Nama pelapor wajib diisi.';
    if (reporterContact.trim().length < 8)
      nextErrors.reporterContact = 'Masukkan nomor HP/WhatsApp yang valid.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Mohon lengkapi data laporan yang ditandai.', 'error');
      return;
    }

    const created = addReport({
      type,
      title,
      category,
      description,
      location,
      shortNote: description.trim().slice(0, 72),
      eventDate,
      eventTime,
      reporterName,
      reporterContact,
      reporterEmail,
      imageUrl: imagePreview || undefined,
    });

    showToast('Laporan berhasil dikirim!', 'success');
    navigate({ name: 'report-success', itemId: created.id });
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F4F7FB] pb-10 animate-fade-in">
      <PageHeader
        title="Lapor Barang"
        subtitle="Isi langsung tanpa perlu login akun"
      />

      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-5xl lg:max-w-7xl px-4 pt-4 md:px-6 lg:px-8 lg:pt-6"
        noValidate
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.9fr_1.3fr] lg:items-start">
          {/* Kolom Kiri: Tipe Laporan & Upload Foto */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-5 shadow-card lg:sticky lg:top-24">
            {/* Toggle Tipe Laporan */}
            <div>
              <p className="mb-2 text-xs font-bold text-slate-800">Jenis Laporan</p>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
                {[
                  { value: 'lost' as const, label: 'Barang Hilang' },
                  { value: 'found' as const, label: 'Barang Temuan' },
                ].map((opt) => {
                  const active = type === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setType(opt.value)}
                      className={`rounded-xl py-2.5 text-xs font-bold transition-all ${
                        active
                          ? 'bg-[#1D6FE8] text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Upload Foto */}
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-800">
                Foto Barang <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />

              {imagePreview ? (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                  <div className="aspect-[16/10] w-full">
                    <img
                      src={imagePreview}
                      alt="Preview foto barang"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="absolute bottom-3 right-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm hover:bg-white"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Ganti
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview('');
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="inline-flex items-center justify-center rounded-full bg-rose-600 p-1.5 text-white shadow-sm hover:bg-rose-700"
                      aria-label="Hapus foto"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center hover:border-[#93C5FD] hover:bg-[#EFF6FF]/60 transition-all"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#1D6FE8] shadow-sm">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                  <p className="mt-2.5 text-xs font-bold text-slate-800">
                    Ketuk untuk upload / pilih foto
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Format JPG, PNG, atau WebP (maks. 4 MB)
                  </p>
                </button>
              )}
            </div>

            <div className="rounded-xl bg-[#EFF6FF] p-3 text-[11.5px] leading-relaxed text-blue-900">
              <p className="font-bold">Tips Keamanan:</p>
              <p className="mt-0.5 text-blue-800/85">
                Hindari menampilkan nomor kartu, KTP/KTM, atau ciri rahasia pada foto agar proses
                verifikasi kepemilikan tetap akurat.
              </p>
            </div>
          </div>

          {/* Kolom Kanan: Detail Barang & Kontak Pelapor */}
          <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 md:p-6 shadow-card">
            {/* Nama Barang */}
            <div>
              <label htmlFor="report-title" className="mb-1.5 block text-xs font-bold text-slate-800">
                Nama Barang <span className="text-rose-500">*</span>
              </label>
              <input
                id="report-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
                }}
                placeholder={
                  type === 'found'
                    ? 'Contoh: Botol Minum Stainless Hitam'
                    : 'Contoh: Charger Laptop USB-C Putih'
                }
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all ${
                  errors.title
                    ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/10'
                    : 'border-slate-200 bg-white focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/10'
                }`}
              />
              {errors.title && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.title}</p>
              )}
            </div>

            {/* Kategori */}
            <div>
              <p className="mb-1.5 text-xs font-bold text-slate-800">Kategori</p>
              <div className="flex flex-wrap gap-2">
                {FORM_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#1D6FE8] text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-[#BFDBFE] hover:text-[#1D6FE8]'
                      }`}
                    >
                      <CategoryIcon category={cat} className="h-3.5 w-3.5" />
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kronologi */}
            <div>
              <label htmlFor="report-desc" className="mb-1.5 block text-xs font-bold text-slate-800">
                Kronologi Singkat / Deskripsi <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="report-desc"
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
                }}
                placeholder={
                  type === 'found'
                    ? 'Jelaskan kondisi barang dan detail tempat ditemukan (hindari membuka ciri rahasia).'
                    : 'Jelaskan kapan terakhir terlihat dan ciri umum barang agar mudah dikenali.'
                }
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all resize-none ${
                  errors.description
                    ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/10'
                    : 'border-slate-200 bg-white focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/10'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.description}</p>
              )}
            </div>

            {/* Lokasi */}
            <div>
              <label htmlFor="report-loc" className="mb-1.5 block text-xs font-bold text-slate-800">
                {type === 'found' ? 'Lokasi Ditemukan' : 'Perkiraan Lokasi Hilang'}{' '}
                <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="report-loc"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) setErrors((prev) => ({ ...prev, location: undefined }));
                  }}
                  placeholder="Contoh: Gedung A Lt. 2 / Kantin Utama"
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 transition-all ${
                    errors.location
                      ? 'border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/10'
                      : 'border-slate-200 bg-white focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/10'
                  }`}
                />
              </div>
              {errors.location && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.location}</p>
              )}
            </div>

            {/* Tanggal & Waktu */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-xs font-bold text-slate-800">
                  Tanggal <span className="text-rose-500">*</span>
                </p>
                <DatePicker
                  value={eventDate}
                  onChange={(val) => {
                    setEventDate(val);
                    if (val && errors.eventDate) {
                      setErrors((prev) => ({ ...prev, eventDate: undefined }));
                    }
                  }}
                  placeholder="Pilih tanggal kejadian"
                  ariaLabel="Pilih tanggal kejadian"
                  size="md"
                />
                {errors.eventDate && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.eventDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="report-time" className="mb-1.5 block text-xs font-bold text-slate-800">
                  Waktu
                </label>
                <div className="relative">
                  <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="report-time"
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs md:text-sm font-medium text-slate-800 focus:border-[#1D6FE8] focus:outline-none focus:ring-4 focus:ring-[#1D6FE8]/10"
                  />
                </div>
              </div>
            </div>

            {/* Kontak Pelapor (Tanpa Akun) */}
            <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              <div>
                <h2 className="text-xs font-bold text-slate-900">Kontak Pelapor</h2>
                <p className="text-[11px] text-slate-500">
                  Digunakan untuk koordinasi verifikasi &amp; serah-terima barang.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={reporterName}
                      onChange={(e) => {
                        setReporterName(e.target.value);
                        if (errors.reporterName)
                          setErrors((prev) => ({ ...prev, reporterName: undefined }));
                      }}
                      placeholder="Nama lengkap / panggilan *"
                      className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.reporterName
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-200 focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/15'
                      }`}
                    />
                  </div>
                  {errors.reporterName && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">
                      {errors.reporterName}
                    </p>
                  )}
                </div>

                <div>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={reporterContact}
                      onChange={(e) => {
                        setReporterContact(e.target.value);
                        if (errors.reporterContact)
                          setErrors((prev) => ({ ...prev, reporterContact: undefined }));
                      }}
                      placeholder="No. WhatsApp / Telepon *"
                      className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.reporterContact
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-200 focus:border-[#1D6FE8] focus:ring-[#1D6FE8]/15'
                      }`}
                    />
                  </div>
                  {errors.reporterContact && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">
                      {errors.reporterContact}
                    </p>
                  )}
                </div>
              </div>

              <input
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="Email kampus (opsional)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D6FE8] focus:outline-none focus:ring-2 focus:ring-[#1D6FE8]/15"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#1D6FE8] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#195EC9] active:scale-[0.99] transition-all"
            >
              Kirim Laporan {type === 'found' ? 'Barang Temuan' : 'Barang Hilang'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
