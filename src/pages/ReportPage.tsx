import React, { useState } from 'react';
import { ArrowLeft, Camera, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemCategory, ItemReportType } from '../types';
import { getTimeInputValue, toDateInputValue } from '../utils/format';

const CATEGORIES: ItemCategory[] = ['Elektronik', 'Kartu', 'Dompet', 'Lainnya'];
const HOLDERS = ['Saya yang simpan', 'Titip ke Security'];
const INPUT =
  'mt-1 w-full rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1D6FE8]';

// Foto diperkecil supaya muat disimpan di localStorage
async function resizeImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

export function ReportPage({ initialType }: { initialType?: ItemReportType }) {
  const { addReport, navigate, goBack, showToast } = useApp();

  const [type, setType] = useState<ItemReportType>(initialType ?? 'found');
  const [image, setImage] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory | ''>('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [when, setWhen] = useState(
    () => `${toDateInputValue(new Date())}T${getTimeInputValue(new Date())}`
  );
  const [holder, setHolder] = useState(HOLDERS[0]);
  const isFound = type === 'found';

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      showToast('Foto harus JPG atau PNG, maksimal 5 MB.', 'error');
      return;
    }
    try {
      setImage(await resizeImage(file));
    } catch {
      showToast('Foto tidak bisa dibaca.', 'error');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category || !description.trim() || !location.trim() || !when) {
      showToast('Mohon lengkapi data laporan.', 'error');
      return;
    }
    const [eventDate, eventTime] = when.split('T');
    const created = addReport({
      type,
      title,
      category,
      description,
      location,
      shortNote: description.trim().slice(0, 72),
      eventDate,
      eventTime,
      // Nama & kontak nanti diambil dari akun setelah ada login
      reporterName: 'Pengguna Kampus',
      reporterContact: '',
      pickupPoint: isFound ? holder : undefined,
      imageUrl: image || undefined,
    });
    navigate({ name: 'report-success', itemId: created.id });
  };

  return (
    <div className="flex flex-1 flex-col bg-white pb-10 animate-fade-in">
      <header className="flex items-center gap-3 rounded-b-[20px] bg-[#1D6FE8] px-4 py-4 text-white lg:rounded-none">
        <button type="button" onClick={goBack} aria-label="Kembali">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">Lapor Barang</h1>
      </header>

      <form onSubmit={handleSubmit} noValidate className="mx-auto w-full max-w-md space-y-3 px-4 pt-4">
        <div className="grid grid-cols-2 rounded-xl bg-blue-50 p-1">
          {(['found', 'lost'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setType(value)}
              className={`rounded-lg py-2 text-xs font-semibold ${
                type === value ? 'bg-[#1D6FE8] text-white' : 'text-slate-600'
              }`}
            >
              {value === 'found' ? 'Saya Menemukan' : 'Saya Kehilangan'}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-3">
          {image ? (
            <img src={image} alt="Foto barang" className="h-14 w-14 rounded-xl object-cover" />
          ) : (
            <span className="h-14 w-14 rounded-xl bg-blue-50" />
          )}
          <span className="flex-1">
            <span className="block text-sm font-semibold">Foto Barang</span>
            <span className="block text-xs text-[#1D6FE8]">Ganti foto · JPG atau PNG, maks. 5 MB</span>
          </span>
          <Camera className="h-5 w-5 text-[#1D6FE8]" />
          <input type="file" accept="image/jpeg,image/png" onChange={handleImage} className="sr-only" />
        </label>

        <label className="block text-sm font-semibold">
          Nama Barang
          <input className={INPUT} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>

        <label className="block text-sm font-semibold">
          Kategori
          <select className={INPUT} value={category} onChange={(e) => setCategory(e.target.value as ItemCategory)}>
            <option value="" disabled>Pilih kategori</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-semibold">
          Deskripsi Singkat
          <textarea className={INPUT} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <p className="text-xs text-slate-500">
          Simpan 1 ciri unik untuk verifikasi. Jangan tuliskan ciri tersebut pada deskripsi publik.
        </p>

        <label className="block text-sm font-semibold">
          {isFound ? 'Lokasi Ditemukan' : 'Lokasi Hilang'}
          <span className="relative block">
            <input className={`${INPUT} pr-10`} value={location} onChange={(e) => setLocation(e.target.value)} />
            <MapPin className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 text-[#1D6FE8]" />
          </span>
        </label>

        <label className="block text-sm font-semibold">
          Waktu
          <input type="datetime-local" className={INPUT} value={when} onChange={(e) => setWhen(e.target.value)} />
        </label>

        {isFound && (
          <fieldset>
            <legend className="text-sm font-semibold">Barang disimpan oleh</legend>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {HOLDERS.map((h) => (
                <label key={h} className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs">
                  <input type="radio" name="holder" checked={holder === h} onChange={() => setHolder(h)} />
                  {h}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <button type="submit" className="w-full rounded-xl bg-[#1D6FE8] py-3 text-sm font-semibold text-white">
          Kirim Laporan
        </button>
      </form>
    </div>
  );
}