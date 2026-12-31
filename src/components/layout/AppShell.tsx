import React, { useEffect } from 'react';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';
import { Toast } from '../ui/Toast';
import { useApp } from '../../context/AppContext';

interface AppShellProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
}

export function AppShell({ children, showBottomNav = true }: AppShellProps) {
  const { route } = useApp();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route.name]);

  return (
    <div className="min-h-screen w-full bg-[#F4F7FB] text-slate-900 flex">
      {/* Desktop Left Sidebar (>= 1024px) */}
      <Sidebar />

      {/* Main Content Column */}
      <div className="flex min-h-screen w-full flex-1 flex-col lg:pl-64 xl:pl-72 min-w-0">
        <main className="flex flex-1 flex-col w-full min-w-0">
          {children}
        </main>

        {/* Mobile & Tablet Bottom Navigation (< 1024px) */}
        {showBottomNav && <BottomNav />}
      </div>

      <Toast />
    </div>
  );
}
