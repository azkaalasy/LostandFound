import { ArrowLeft, Check, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ReportSuccessPage({ itemId }: { itemId: string }) {
  const { getItemById, navigate, goBack } = useApp();
  const item = getItemById(itemId);
  const isFound = item?.type === 'found';
  const date = item
    ? new Date(`${item.eventDate}T00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <div className="flex flex-1 flex-col bg-white pb-10 animate-fade-in">
      <header className="flex items-center gap-3 rounded-b-[20px] bg-[#1D6FE8] px-4 py-4 text-white lg:rounded-none">
        <button type="button" onClick={goBack} aria-label="Kembali">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">Laporan Terkirim</h1>
      </header>

      <div className="mx-auto w-full max-w-md space-y-4 px-4 pt-10 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-green-600 text-green-600">
            <Check className="h-5 w-5" />
          </span>
        </span>
        <h2 className="text-lg font-bold">Laporan berhasil dikirim</h2>
        <p className="text-sm text-slate-500">
          Terima kasih sudah membantu. Laporan Anda kini dapat dilihat oleh komunitas kampus.
        </p>

        {item && (
          <div className="rounded-xl bg-blue-50 p-3 text-left">
            <div className="flex gap-3">
              <img src={item.imageUrl} alt={item.title} className="h-14 w-14 rounded-lg object-cover" />
              <div>
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-xs text-slate-500">{item.location}</p>
                <span className="mt-1 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-[11px] text-[#1D6FE8]">
                  {isFound ? 'Ditemukan' : 'Hilang'}
                </span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              {item.code} · {date}, {item.eventTime.replace(':', '.')} WIB
            </p>
          </div>
        )}

        {isFound && (
          <div className="flex gap-2 rounded-xl bg-blue-50 p-3 text-left text-xs text-slate-600">
            <Info className="h-4 w-4 shrink-0 text-[#1D6FE8]" />
            <p>
              Jika ada yang mengajukan klaim, periksa cirinya melalui Verifikasi → Permintaan Masuk
              sebelum menyerahkan barang.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="w-full rounded-xl bg-[#1D6FE8] py-3 text-sm font-semibold text-white"
        >
          Ke Beranda
        </button>
        {isFound && (
          <p className="text-xs text-slate-500">Jaga barang tetap aman hingga pemilik terverifikasi.</p>
        )}
      </div>
    </div>
  );
}