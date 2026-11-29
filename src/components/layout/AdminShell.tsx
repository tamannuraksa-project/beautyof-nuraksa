'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import {
  Banknote,
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  Settings,
  ShieldCheck,
  Tent,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_NAV_LINKS } from '@/config/site';
import type { AdminUser } from '@/types';

const ICON_MAP = {
  LayoutDashboard,
  Ticket,
  Tent,
  CalendarDays,
  QrCode,
  Banknote,
  Users,
  BarChart3,
  Settings,
  ShieldCheck,
} as const;

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const visibleLinks = ADMIN_NAV_LINKS.filter(
    (item) => !item.superAdminOnly || admin.role === 'SUPER_ADMIN'
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface-container text-deep-navy">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 bg-deep-navy text-on-deep-navy flex-col justify-between border-r border-on-deep-navy/10 no-print">
        <div>
          <div className="h-20 px-gutter-lg flex items-center gap-3 border-b border-on-deep-navy/10">
            <BrandLogo size={40} />
            <div>
              <span className="block font-headline text-title-md text-on-deep-navy leading-none">
                TAHURA NURAKSA
              </span>
              <span className="block font-label text-label-sm text-sage-green mt-1">
                Admin Portal
              </span>
            </div>
          </div>

          <nav className="p-gutter-md flex flex-col gap-1" aria-label="Menu Admin">
            {visibleLinks.map((item) => {
              const Icon = ICON_MAP[item.icon];
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-[44px] flex items-center gap-3 rounded-lg px-4 py-2.5 font-label text-label-lg transition-colors ${
                    active
                      ? 'bg-golden-yellow text-on-golden-yellow'
                      : 'text-on-deep-navy/85 hover:bg-on-deep-navy/10'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-gutter-md border-t border-on-deep-navy/10 space-y-2">
          <Link
            href="/"
            className="min-h-[44px] flex items-center justify-center rounded-lg border border-on-deep-navy/20 text-sage-green hover:text-on-deep-navy px-4 py-2 font-label text-label-sm"
          >
            Lihat Website Publik
          </Link>
          <button
            type="button"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
            className="w-full min-h-[44px] flex items-center gap-3 rounded-lg text-sage-green hover:bg-on-deep-navy/10 hover:text-on-deep-navy px-4 py-2.5 font-label text-label-lg transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{loggingOut ? 'Keluar...' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 h-20 bg-light-surface-container-low border-b border-light-outline-variant/60 px-page-margin flex items-center justify-between gap-gutter-md no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Tutup menu admin' : 'Buka menu admin'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg bg-soft-gray text-deep-navy"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
            <div>
              <p className="font-headline text-title-md md:text-title-lg text-deep-navy leading-tight">
                Operasional Tahura Nuraksa
              </p>
              <p className="font-body text-label-sm text-text-gray hidden sm:block">
                Zona waktu Asia/Makassar (WITA)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <div className="text-right hidden sm:block">
              <p className="font-label text-label-sm text-deep-navy">{admin.nama}</p>
              <p className="font-mono text-label-sm text-text-gray">@{admin.username}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-light-primary-container text-light-on-primary-container px-3 py-1.5 font-label text-label-sm">
              <span className="w-2 h-2 rounded-full bg-forest-green" aria-hidden="true" />
              {admin.role}
            </span>
          </div>
        </header>

        {mobileOpen && (
          <div className="lg:hidden bg-deep-navy text-on-deep-navy p-gutter-md border-b border-on-deep-navy/10 no-print">
            <nav className="grid grid-cols-1 sm:grid-cols-2 gap-2" aria-label="Menu Admin Seluler">
              {visibleLinks.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`min-h-[44px] flex items-center rounded-lg px-3 py-2 font-label text-label-sm ${
                      active
                        ? 'bg-golden-yellow text-on-golden-yellow'
                        : 'text-on-deep-navy/90 hover:bg-on-deep-navy/10'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className="sm:col-span-2 min-h-[44px] rounded-lg border border-on-deep-navy/25 text-sage-green px-3 py-2 font-label text-label-sm text-center"
              >
                {loggingOut ? 'Keluar...' : 'Logout'}
              </button>
            </nav>
          </div>
        )}

        <main className="flex-1 p-page-margin lg:p-gutter-xl max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
