import { CheckCircle2, Eye, Home } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ItemStatusBadge } from '../components/ui/Badge';
import { formatShortDate } from '../utils/format';

export function ReportSuccessPage({ itemId }: { itemId: string }) {
  const { getItemById, navigate } = useApp();
  const item = getItemById(itemId);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 animate-scale-in">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-6 md:p-8 text-center shadow-card">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-slate-900">
          Laporan Terkirim!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Terima kasih telah membantu komunitas kampus. Laporan Anda sudah tayang di Beranda dan
          halaman Cari Barang.
        </p>

        {item && (
          <div className="mt-6 w-full rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-left">
            <div className="flex items-center gap-3">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-16 w-16 shrink-0 rounded-xl object-cover bg-slate-200"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#1D6FE8]">{item.code}</span>
                  <ItemStatusBadge status={item.status} />
                </div>
                <p className="mt-1 truncate text-sm font-bold text-slate-900">{item.title}</p>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {item.category} • {formatShortDate(item.eventDate)} {item.eventTime}
                </p>
              </div>
            </div>
            <div className="mt-3 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-600">
              <span className="font-semibold text-slate-700">Lokasi:</span> {item.location}
            </div>
          </div>
        )}

        <div className="mt-7 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D6FE8] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#195EC9] transition-all"
          >
            <Home className="h-4 w-4" />
            Kembali ke Beranda
          </button>

          {item && (
            <button
              type="button"
              onClick={() => navigate({ name: 'detail', itemId: item.id, from: 'home' })}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Eye className="h-4 w-4" />
              Lihat Detail Laporan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
