import {
  BadgeCheck,
  Home,
  PackageSearch,
  PlusCircle,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function Sidebar() {
  const {
    route,
    navigate,
    pendingVerificationsCount,
    resetDemoData,
  } = useApp();

  const isActive = (
    key: 'home' | 'search' | 'report' | 'verification'
  ) => {
    if (key === 'verification') {
      return route.name === 'verification' || route.name === 'handover';
    }
    if (key === 'home') {
      return route.name === 'home' || route.name === 'detail' || route.name === 'claim' || route.name === 'claim-success';
    }
    if (key === 'report') {
      return route.name === 'report' || route.name === 'report-success';
    }
    return route.name === key;
  };

  const navItems = [
    {
      key: 'home' as const,
      label: 'Beranda',
      icon: Home,
      onClick: () => navigate({ name: 'home' }),
    },
    {
      key: 'search' as const,
      label: 'Cari Barang',
      icon: Search,
      onClick: () => navigate({ name: 'search' }),
    },
    {
      key: 'report' as const,
      label: 'Lapor Barang',
      icon: PlusCircle,
      onClick: () => navigate({ name: 'report' }),
    },
    {
      key: 'verification' as const,
      label: 'Verifikasi',
      icon: BadgeCheck,
      badge: pendingVerificationsCount > 0 ? pendingVerificationsCount : undefined,
      onClick: () =>
        navigate({ name: 'verification', verifSubTab: 'incoming' }),
    },
  ];

  return (
    <aside
      aria-label="Navigasi desktop"
      className="hidden lg:flex lg:w-64 xl:w-72 lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 z-30 border-r border-slate-200/80 bg-white"
    >
      {/* Brand */}
      <button
        type="button"
        onClick={() => navigate({ name: 'home' })}
        className="flex items-center gap-3 px-6 py-5 border-b border-slate-100 text-left hover:bg-slate-50/60 transition-colors"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1D6FE8] text-white shadow-sm">
          <PackageSearch className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-extrabold tracking-tight text-slate-900">
            Lost &amp; Found
          </p>
          <p className="truncate text-[11px] font-medium text-slate-500">
            Portal Kampus
          </p>
        </div>
      </button>

      {/* Primary Nav — tanpa tab Profil */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        <p className="px-3 pb-2 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          Menu Utama
        </p>
        {navItems.map((item) => {
          const active = isActive(item.key);
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              aria-current={active ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all ${
                active
                  ? 'bg-[#EFF6FF] font-bold text-[#1D6FE8]'
                  : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-[19px] w-[19px] shrink-0 transition-colors ${
                  active ? 'text-[#1D6FE8]' : 'text-slate-400 group-hover:text-slate-600'
                }`}
                strokeWidth={active ? 2.25 : 1.9}
              />
              <span className="flex-1 truncate text-left">{item.label}</span>
              {item.badge !== undefined && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#1D6FE8] px-1.5 text-[11px] font-bold text-white">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Quick CTA */}
        <div className="pt-5 px-1">
          <button
            type="button"
            onClick={() => navigate({ name: 'report', initialType: 'found' })}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D6FE8] px-4 py-3 text-xs font-bold text-white shadow-sm hover:bg-[#195EC9] active:scale-[0.98] transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            Buat Laporan Baru
          </button>
        </div>
      </nav>

      {/* Footer Info (tanpa akun/profil) */}
      <div className="border-t border-slate-100 p-4 space-y-2.5">
        <div className="rounded-xl bg-[#F4F7FB] px-3 py-2.5">
          <p className="text-[11px] font-bold text-slate-700">Akses Langsung</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
            Tanpa login. Data tersimpan lokal di browser Anda.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-brand-200 hover:text-[#1D6FE8] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Data Demo
        </button>
      </div>
    </aside>
  );
}
