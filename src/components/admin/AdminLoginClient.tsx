'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, EyeOff, Lock, LogIn, ShieldCheck, User } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/States';
import type { ApiResponse } from '@/types';

export function AdminLoginClient() {
  const router = useRouter();
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password) {
      setErrorMsg('Username dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password,
        }),
      });
      const json = (await res.json()) as ApiResponse<{ admin: unknown }>;
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || 'Login gagal. Periksa username dan password Anda.');
        return;
      }
      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setErrorMsg('Gagal menghubungi server autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-cream">
      {/* Left Brand Context Panel */}
      <section className="relative hidden lg:flex lg:col-span-6 bg-deep-navy text-on-deep-navy flex-col justify-between p-gutter-xl overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <BrandLogo size={44} />
          <div>
            <span className="font-headline text-title-md text-on-deep-navy block leading-none">
              TAHURA NURAKSA
            </span>
            <span className="font-body text-label-sm text-sage-green block mt-1">
              Lombok Barat, Nusa Tenggara Barat
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-gutter-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-green border border-sage-green/30 text-golden-yellow px-4 py-1.5 font-label text-label-sm uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            PORTAL PENGELOLA
          </span>
          <h1 className="font-display text-display-md text-on-deep-navy">
            Sistem Manajemen <span className="text-golden-yellow">Tahura Nuraksa</span>
          </h1>
          <p className="font-body text-body-md text-on-deep-navy/85">
            Kelola pemesanan tiket wisata, reservasi lahan kemah, verifikasi QR Code, pencatatan
            pembayaran tunai di lokasi, serta laporan statistik aktual.
          </p>
        </div>

        <p className="relative z-10 font-body text-label-sm text-sage-green">
          Akses dibatasi untuk petugas ADMIN dan SUPER_ADMIN resmi.
        </p>
      </section>

      {/* Right Login Form */}
      <section className="lg:col-span-6 flex items-center justify-center p-page-margin sm:p-gutter-xl">
        <div className="w-full max-w-md flex flex-col gap-gutter-lg">
          <div className="flex lg:hidden items-center gap-3">
            <BrandLogo size={40} />
            <div>
              <span className="block font-headline text-title-md text-deep-navy leading-none">
                TAHURA NURAKSA
              </span>
              <span className="block font-body text-label-sm text-forest-green mt-1">
                Portal Pengelola
              </span>
            </div>
          </div>

          <Card variant="white" className="p-gutter-xl shadow-xl flex flex-col gap-gutter-lg">
            <header>
              <span className="font-label text-label-sm uppercase tracking-wider text-forest-green">
                MASUK DASHBOARD
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy mt-1">
                Admin Login
              </h2>
              <p className="font-body text-body-sm text-text-gray mt-1">
                Masuk menggunakan akun pengelola resmi Tahura Nuraksa.
              </p>
            </header>

            {errorMsg && <ErrorState title="Login Ditolak" message={errorMsg} />}

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="admin-username" className="font-label text-label-lg text-deep-navy">
                  Username
                </label>
                <div className="relative">
                  <User
                    className="w-5 h-5 text-text-gray absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-username"
                    type="text"
                    required
                    autoComplete="username"
                    placeholder="Masukkan username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface-container-low text-deep-navy pl-11 pr-4 py-2.5 font-body text-body-md focus:border-forest-green"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="admin-password" className="font-label text-label-lg text-deep-navy">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="w-5 h-5 text-text-gray absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[44px] rounded-lg border border-light-outline-variant bg-light-surface-container-low text-deep-navy pl-11 pr-12 py-2.5 font-body text-body-md focus:border-forest-green"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-text-gray hover:text-deep-navy"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Masuk ke Portal</span>
              </Button>
            </form>

            <footer className="border-t border-light-outline-variant/40 pt-gutter-md flex items-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 font-label text-label-sm text-forest-green hover:text-deep-navy py-1"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
            </footer>
          </Card>
        </div>
      </section>
    </main>
  );
}
