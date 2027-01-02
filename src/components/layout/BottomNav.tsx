import { BadgeCheck, Home, PlusCircle, Search, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function BottomNav() {
  const { route, navigate, pendingVerificationsCount } = useApp();

    const isActive = (key: 'home' | 'search' | 'report' | 'verification' | 'profile') => {
    if (key === 'verification') {
      return route.name === 'verification' || route.name === 'handover';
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
      label: 'Cari',
      icon: Search,
      onClick: () => navigate({ name: 'search' }),
    },
    {
      key: 'report' as const,
      label: 'Lapor',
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
        {
      key: 'profile' as const,
      label: 'Profil',
      icon: User,
      onClick: () => navigate({ name: 'profile' }),
    },
  ];

  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky bottom-0 z-30 w-full border-t border-slate-200/80 bg-white/95 backdrop-blur-md pb-safe lg:hidden"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-5 px-2 pt-2.5 pb-1">
        {navItems.map((item) => {
          const active = isActive(item.key);
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              className="group relative flex flex-col items-center justify-center gap-1 py-1 transition-colors focus:outline-none"
              aria-current={active ? 'page' : undefined}
            >
              <div className="relative flex h-6 w-6 items-center justify-center">
                <Icon
                  className={`h-[21px] w-[21px] transition-colors ${
                    active
                      ? 'text-[#1D6FE8]'
                      : 'text-slate-500 group-hover:text-slate-700'
                  }`}
                  strokeWidth={active ? 2.2 : 1.75}
                />
                {item.badge !== undefined && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1D6FE8] px-1 text-[9.5px] font-bold text-white ring-2 ring-white">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] md:text-xs leading-none tracking-tight transition-colors ${
                  active ? 'font-bold text-[#1D6FE8]' : 'font-medium text-slate-600'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
