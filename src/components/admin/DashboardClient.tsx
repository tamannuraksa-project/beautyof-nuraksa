'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Activity,
  Banknote,
  CheckCircle2,
  Clock,
  RefreshCw,
  Tent,
  Ticket,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { formatRupiah, formatWitaDateTimeLabel } from '@/lib/formatting';
import type { ApiResponse, DashboardStatistics } from '@/types';

const VisitorPeriodChart = dynamic(
  () => import('@/components/charts/AdminCharts').then((m) => m.VisitorPeriodChart),
  { ssr: false, loading: () => <LoadingSkeleton rows={3} /> }
);

const RevenuePeriodChart = dynamic(
  () => import('@/components/charts/AdminCharts').then((m) => m.RevenuePeriodChart),
  { ssr: false, loading: () => <LoadingSkeleton rows={3} /> }
);

export function DashboardClient() {
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [stats, setStats] = React.useState<DashboardStatistics | null>(null);

  const fetchStats = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.set('date_from', dateFrom);
      if (dateTo) params.set('date_to', dateTo);

      const res = await fetch(`/api/admin/dashboard?${params.toString()}`);
      const json = (await res.json()) as ApiResponse<DashboardStatistics>;
      if (!res.ok || !json.success || !json.data) {
        setErrorMsg(json.message || 'Gagal memuat statistik dashboard.');
        return;
      }
      setStats(json.data);
    } catch {
      setErrorMsg('Gagal menghubungi server dashboard.');
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo]);

  React.useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  const s = stats?.summary;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
            Dashboard Overview
          </h1>
          <p className="font-body text-body-sm text-text-gray mt-1">
            Seluruh angka bersumber langsung dari database aktual. Pendapatan hanya menghitung
            transaksi berstatus LUNAS.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-gutter-sm">
          <div>
            <label htmlFor="dash-from" className="block font-label text-label-sm text-deep-navy">
              Dari Tanggal
            </label>
            <input
              id="dash-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
            />
          </div>
          <div>
            <label htmlFor="dash-to" className="block font-label text-label-sm text-deep-navy">
              Sampai Tanggal
            </label>
            <input
              id="dash-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
            />
          </div>
          {(dateFrom || dateTo) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
            >
              Reset
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => void fetchStats()}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Segarkan</span>
          </Button>
        </div>
      </div>

      {loading && <LoadingSkeleton rows={5} />}
      {!loading && errorMsg && <ErrorState message={errorMsg} onRetry={() => void fetchStats()} />}

      {!loading && !errorMsg && s && stats && (
        <>
          {/* 10 KPI Cards */}
          <section aria-label="Ringkasan Statistik" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-gutter-md">
            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Booking Tiket</span>
                <Ticket className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </div>
              <p className="font-headline text-headline-md text-deep-navy tabular-nums">
                {s.total_booking_tiket}
              </p>
              <span className="font-body text-label-sm text-text-gray">Total pemesanan tiket</span>
            </Card>

            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Booking Camping</span>
                <Tent className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </div>
              <p className="font-headline text-headline-md text-deep-navy tabular-nums">
                {s.total_booking_camping}
              </p>
              <span className="font-body text-label-sm text-text-gray">
                Aktif: {s.reservasi_camping_aktif} reservasi
              </span>
            </Card>

            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Pengunjung Check-in</span>
                <UserCheck className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </div>
              <p className="font-headline text-headline-md text-deep-navy tabular-nums">
                {s.total_pengunjung_checkin}
              </p>
              <span className="font-body text-label-sm text-text-gray">
                Domestik {s.checkin_domestik} | Asing {s.checkin_mancanegara}
              </span>
            </Card>

            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Pendapatan Tiket</span>
                <Banknote className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </div>
              <p className="font-headline text-title-lg text-forest-green tabular-nums">
                {formatRupiah(s.pendapatan_tiket)}
              </p>
              <span className="font-body text-label-sm text-text-gray">Status LUNAS (tunai)</span>
            </Card>

            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Pendapatan Camping</span>
                <Tent className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </div>
              <p className="font-headline text-title-lg text-forest-green tabular-nums">
                {formatRupiah(s.pendapatan_camping)}
              </p>
              <span className="font-body text-label-sm text-text-gray">Status LUNAS (tunai)</span>
            </Card>

            <Card variant="navy" className="p-gutter-lg flex flex-col justify-between gap-2 border border-golden-yellow/40 sm:col-span-2 xl:col-span-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-sage-green">
                  Total Pendapatan Keseluruhan
                </span>
                <Wallet className="w-5 h-5 text-golden-yellow" aria-hidden="true" />
              </div>
              <p className="font-headline text-headline-md text-golden-yellow tabular-nums">
                {formatRupiah(s.total_pendapatan)}
              </p>
              <span className="font-body text-label-sm text-on-deep-navy/80">
                Akumulasi transaksi tunai berstatus LUNAS
              </span>
            </Card>

            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Belum Dibayar</span>
                <Clock className="w-5 h-5 text-warm-amber" aria-hidden="true" />
              </div>
              <p className="font-headline text-headline-md text-deep-navy tabular-nums">
                {s.booking_belum_bayar}
              </p>
              <span className="font-body text-label-sm text-text-gray">BELUM_BAYAR</span>
            </Card>

            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Booking Lunas</span>
                <CheckCircle2 className="w-5 h-5 text-forest-green" aria-hidden="true" />
              </div>
              <p className="font-headline text-headline-md text-deep-navy tabular-nums">
                {s.booking_lunas}
              </p>
              <span className="font-body text-label-sm text-text-gray">Sudah dibayar tunai</span>
            </Card>

            <Card variant="white" className="p-gutter-lg flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-text-gray">Kedaluwarsa</span>
                <Activity className="w-5 h-5 text-text-gray" aria-hidden="true" />
              </div>
              <p className="font-headline text-headline-md text-deep-navy tabular-nums">
                {s.booking_kedaluwarsa}
              </p>
              <span className="font-body text-label-sm text-text-gray">Melewati batas waktu</span>
            </Card>
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <Card variant="white" className="p-gutter-xl space-y-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-lg text-deep-navy">
                  Grafik Kunjungan Aktual vs Booking
                </h2>
                <Link
                  href="/admin/laporan"
                  className="font-label text-label-sm text-forest-green hover:underline"
                >
                  Laporan Lengkap
                </Link>
              </div>
              {stats.daily_series.length > 0 ? (
                <VisitorPeriodChart data={stats.daily_series} />
              ) : (
                <EmptyState
                  title="Belum Ada Data Periode Ini"
                  description="Grafik pengunjung akan muncul setelah ada transaksi booking atau check-in pada rentang tanggal ini."
                />
              )}
            </Card>

            <Card variant="white" className="p-gutter-xl space-y-gutter-md">
              <h2 className="font-headline text-title-lg text-deep-navy">
                Grafik Pendapatan Tunai (LUNAS)
              </h2>
              {stats.daily_series.length > 0 ? (
                <RevenuePeriodChart data={stats.daily_series} />
              ) : (
                <EmptyState
                  title="Belum Ada Pendapatan Tercatat"
                  description="Grafik pendapatan hanya menampilkan pembayaran tunai yang telah dikonfirmasi LUNAS."
                />
              )}
            </Card>
          </section>

          {/* Recent Bookings & Activity */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <Card variant="white" className="lg:col-span-7 p-gutter-xl space-y-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-deep-navy">Booking Terbaru</h2>
                <Link
                  href="/admin/scan-qr"
                  className="font-label text-label-sm text-forest-green hover:underline"
                >
                  Buka Scan QR
                </Link>
              </div>
              {stats.recent_bookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-body-sm">
                    <thead>
                      <tr className="border-b border-light-outline-variant/50 font-label text-label-sm text-text-gray">
                        <th className="py-2 pr-3">Kode</th>
                        <th className="py-2 pr-3">Pemesan</th>
                        <th className="py-2 pr-3">Tagihan</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/30">
                      {stats.recent_bookings.map((b) => (
                        <tr key={b.kode}>
                          <td className="py-2.5 pr-3 font-mono text-deep-navy">
                            {b.kode}
                            <span className="block text-label-sm font-body text-text-gray">
                              {b.jenis} ({b.tanggal})
                            </span>
                          </td>
                          <td className="py-2.5 pr-3">{b.nama_pemesan}</td>
                          <td className="py-2.5 pr-3 font-mono tabular-nums">
                            {formatRupiah(b.total_biaya)}
                          </td>
                          <td className="py-2.5">
                            <div className="flex flex-wrap gap-1">
                              <StatusBadge status={b.status_pembayaran} />
                              <StatusBadge status={b.status_booking} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  title="Belum Ada Booking"
                  description="Booking tiket atau reservasi lahan kemah terbaru akan tampil di sini."
                />
              )}
            </Card>

            <Card variant="white" className="lg:col-span-5 p-gutter-xl space-y-gutter-md">
              <h2 className="font-headline text-title-lg text-deep-navy">Aktivitas Terbaru</h2>
              {stats.recent_activities.length > 0 ? (
                <ul className="space-y-gutter-sm">
                  {stats.recent_activities.map((log) => (
                    <li
                      key={log.log_id}
                      className="rounded-lg bg-cream p-3 border border-light-outline-variant/40 text-body-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-forest-green">
                          {log.aktivitas}
                        </span>
                        <span className="font-mono text-label-sm text-text-gray">
                          {formatWitaDateTimeLabel(log.timestamp)}
                        </span>
                      </div>
                      <p className="text-deep-navy mt-1">{log.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="Belum Ada Aktivitas"
                  description="Log aktivitas sistem akan tercatat otomatis saat transaksi berlangsung."
                />
              )}
            </Card>
          </section>
        </>
      )}
    </div>
  );
}
