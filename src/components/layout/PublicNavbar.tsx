'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, ShieldCheck, X } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { PUBLIC_NAV_LINKS } from '@/config/site';

export function PublicNavbar({ brandName = 'TAHURA NURAKSA' }: { brandName?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const headerRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [mobileOpen]);

  return (
    <header ref={headerRef} className="sticky top-0 z-50 w-full bg-deep-navy border-b border-on-deep-navy/10 no-print">
      <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-md">
        <Link href="/" className="flex items-center gap-3 shrink-0 min-h-[44px]">
          <BrandLogo size={40} />
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-on-deep-navy tracking-tight leading-none uppercase">
              {brandName}
            </span>
            <span className="font-body text-label-sm text-sage-green hidden sm:block mt-1">
              Lombok Barat, NTB
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-gutter-md xl:gap-gutter-lg" aria-label="Navigasi utama">
          {PUBLIC_NAV_LINKS.filter((item) => item.href !== '/cek-booking').map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-label text-label-lg whitespace-nowrap transition-colors duration-state-change py-2 ${
                  active
                    ? 'text-golden-yellow'
                    : 'text-on-deep-navy/90 hover:text-golden-yellow'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <Link
            href="/cek-booking"
            aria-label="Cek status booking"
            title="Cek Status Booking"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-on-deep-navy/10 text-on-deep-navy hover:bg-on-deep-navy/20 transition-colors duration-state-change"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
          </Link>

          <Link
            href="/pesan-tiket"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] rounded-full bg-golden-yellow text-on-golden-yellow px-gutter-lg py-2.5 font-label text-label-lg hover:bg-warm-amber transition-colors duration-state-change whitespace-nowrap"
          >
            Pesan Tiket
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-nav"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-on-deep-navy/10 text-on-deep-navy hover:bg-on-deep-navy/20 transition-colors duration-state-change"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="public-mobile-nav"
          className="bg-deep-navy border-t border-on-deep-navy/10 px-page-margin py-gutter-lg lg:absolute lg:right-page-margin lg:top-full lg:mt-2 lg:w-72 lg:rounded-xl lg:border lg:border-on-deep-navy/15 lg:shadow-2xl lg:p-gutter-md"
        >
          <nav className="flex flex-col gap-gutter-sm lg:hidden" aria-label="Navigasi seluler">
            {PUBLIC_NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-[44px] flex items-center px-3 rounded-lg font-label text-label-lg ${
                    active
                      ? 'bg-forest-green text-golden-yellow'
                      : 'text-on-deep-navy/90 hover:bg-on-deep-navy/10'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <Link
                href="/pesan-tiket"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-golden-yellow text-on-golden-yellow px-gutter-lg py-2.5 font-label text-label-lg"
              >
                Pesan Tiket Masuk
              </Link>
              <Link
                href="/reservasi-camping"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-on-deep-navy/35 text-on-deep-navy px-gutter-lg py-2.5 font-label text-label-lg"
              >
                Reservasi Lahan Kemah
              </Link>
            </div>
          </nav>

          <div className="mt-3 pt-3 border-t border-on-deep-navy/15 lg:mt-0 lg:pt-0 lg:border-t-0 flex flex-col gap-1.5">
            <span className="px-3 font-label text-label-sm uppercase tracking-wider text-sage-green">
              Akses Pengelola
            </span>
            <Link
              href="/admin/login"
              className="min-h-[44px] flex items-center gap-2.5 px-3 rounded-lg font-label text-label-lg text-golden-yellow bg-forest-green/45 border border-golden-yellow/30 hover:bg-forest-green/70 transition-colors"
            >
              <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Portal Petugas</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
