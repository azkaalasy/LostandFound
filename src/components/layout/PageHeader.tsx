import React from 'react';
import { Bell, ChevronLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  sticky?: boolean;
  showQuickActions?: boolean;
}

export function PageHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
  sticky = true,
  showQuickActions = true,
}: PageHeaderProps) {
  const { navigate, pendingVerificationsCount } = useApp();

  return (
    <header
      className={`${
        sticky ? 'sticky top-0 z-20' : ''
      } w-full border-b border-slate-200/70 bg-white/95 backdrop-blur-md pt-safe`}
    >
      <div className="mx-auto flex w-full max-w-5xl lg:max-w-7xl items-center justify-between gap-3 px-4 py-3.5 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200/70 active:scale-95 transition-all"
              aria-label="Kembali"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-[18px] lg:text-[22px] font-extrabold tracking-tight text-slate-900">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-xs lg:text-[13px] text-slate-500">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {rightSlot}
          {showQuickActions && (
            <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-slate-200/80">
              <button
                type="button"
                onClick={() =>
                  navigate({ name: 'verification', verifSubTab: 'incoming' })
                }
                className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-[#1D6FE8] transition-colors"
                aria-label="Verifikasi permintaan masuk"
                title="Verifikasi permintaan masuk"
              >
                <Bell className="h-[19px] w-[19px]" />
                {pendingVerificationsCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
