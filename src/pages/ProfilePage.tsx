import { Bell, CheckCircle2, ChevronRight, ClipboardList, HelpCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

// Data contoh sesuai Figma, nanti diambil dari akun
const STATS = [
  ['3', 'Laporan'],
  ['2', 'Ditemukan'],
  ['1', 'Selesai'],
];

export function ProfilePage({ onLogout }: { onLogout: () => void }) {
  const { navigate } = useApp();
  const menu = [
    { icon: ClipboardList, title: 'Laporan Saya', text: 'Kelola 3 laporan Anda' },
    {
      icon: CheckCircle2,
      title: 'Riwayat Verifikasi',
      text: 'Lihat klaim dan serah-terima',
      onClick: () => navigate({ name: 'verification', verifSubTab: 'history' }),
    },
    { icon: Bell, title: 'Notifikasi', text: 'Pembaruan barang dan klaim', onClick: () => navigate({ name: 'notifications' }) },
    { icon: HelpCircle, title: 'Bantuan', text: 'Panduan keamanan dan pelaporan' },
  ];

  return (
    <div className="flex flex-1 flex-col bg-white pb-8 animate-fade-in">
      <header className="rounded-b-[20px] bg-[#1D6FE8] px-5 py-4 text-white lg:rounded-none">
        <h1 className="text-lg font-bold">Profil</h1>
        <p className="text-xs text-white/90">Bagian dari komunitas yang peduli.</p>
      </header>

      <div className="mx-auto w-full max-w-md space-y-4 px-4 pt-6">
        <div className="flex flex-col items-center gap-1">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-lg font-bold text-[#1D6FE8]">
            RA
          </span>
          <p className="font-bold">Rina A.</p>
          <p className="text-xs text-slate-500">rina.a@example.com</p>
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-[11px] text-green-700">
            Terverifikasi
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {STATS.map(([value, label]) => (
            <div key={label} className="rounded-xl bg-blue-50 py-3">
              <p className="text-lg font-bold">{value}</p>
              <p className="text-[11px] text-slate-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="divide-y divide-blue-100 rounded-xl bg-blue-50 px-3">
          {menu.map(({ icon: Icon, title, text, onClick }) => (
            <button key={title} type="button" onClick={onClick} className="flex w-full items-center gap-3 py-3 text-left">
              <Icon className="h-5 w-5 text-[#1D6FE8]" />
              <span className="flex-1">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-slate-500">{text}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-[#1D6FE8]" />
            </button>
          ))}
        </div>

        <button type="button" onClick={onLogout} className="w-full rounded-xl border border-red-400 py-3 text-sm font-semibold text-red-600">
          Keluar
        </button>
      </div>
    </div>
  );
}