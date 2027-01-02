import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Search, UserRound, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';

const INCOMING: AppRoute = { name: 'verification', verifSubTab: 'incoming' };
const HISTORY: AppRoute = { name: 'verification', verifSubTab: 'history' };

// Data contoh sesuai Figma
const NEW_ITEMS = [
  { icon: UserRound, title: 'Pengajuan verifikasi baru', text: 'Rina A. mengajukan klaim Dompet', time: '5 menit lalu', link: 'Verifikasi · Permintaan Masuk', to: INCOMING },
  { icon: CheckCircle2, title: 'Klaim Anda Cocok, kontak penemu terbuka', text: 'Kartu mahasiswa (KTM) · Nadia S.', time: '1 jam lalu', link: 'Kontak & Serah-Terima', to: HISTORY },
  { icon: Search, title: 'Barang mirip ditemukan', text: 'Laptop silver di Perpustakaan mirip laporan Anda.', time: '3 jam lalu', link: 'Detail Barang · Laptop', to: { name: 'search' } as AppRoute },
];
const OLD_ITEMS = [
  { icon: XCircle, title: 'Pengajuan ditolak', text: 'Ciri Tumbler tidak sesuai. Coba periksa hasil lain.', time: 'Kemarin', link: 'Verifikasi · Pengajuan Saya', to: HISTORY },
  { icon: CheckCircle2, title: 'Laporan selesai', text: 'Payung biru sudah dikembalikan ke pemilik.', time: '2 hari lalu', link: 'Riwayat Verifikasi · Dikembalikan', to: HISTORY },
];

export function NotificationsPage() {
  const { navigate, goBack } = useApp();
  const [allRead, setAllRead] = useState(false);

  const card = (n: (typeof NEW_ITEMS)[number], unread: boolean) => (
    <button
      key={n.title}
      type="button"
      onClick={() => navigate(n.to)}
      className={`flex w-full gap-3 rounded-xl border border-blue-100 p-3 text-left ${unread ? 'bg-blue-50' : 'bg-white'}`}
    >
      <n.icon className="h-5 w-5 shrink-0 text-[#1D6FE8]" />
      <span>
        <span className="block text-sm font-semibold">{n.title}</span>
        <span className="block text-xs text-slate-500">{n.text}</span>
        <span className="block text-xs text-slate-500">{n.time}</span>
        <span className="block text-xs text-[#1D6FE8]">{n.link} →</span>
      </span>
    </button>
  );

  return (
    <div className="flex flex-1 flex-col bg-white pb-8 animate-fade-in">
      <header className="flex items-center gap-3 rounded-b-[20px] bg-[#1D6FE8] px-4 py-4 text-white lg:rounded-none">
        <button type="button" onClick={goBack} aria-label="Kembali">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">Notifikasi</h1>
      </header>

      <div className="mx-auto w-full max-w-md space-y-2 px-4 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Baru</h2>
          <button type="button" onClick={() => setAllRead(true)} className="text-xs text-[#1D6FE8]">
            Tandai semua dibaca
          </button>
        </div>
        {NEW_ITEMS.map((n) => card(n, !allRead))}
        <h2 className="pt-2 text-sm font-bold">Sebelumnya</h2>
        {OLD_ITEMS.map((n) => card(n, false))}
      </div>
    </div>
  );
}