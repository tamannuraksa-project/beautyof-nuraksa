'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { FileSpreadsheet, Printer, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { exportReportToExcel } from '@/lib/export/excelExport';
import { formatRupiah, todayWitaDate } from '@/lib/formatting';
import type {
  ApiResponse,
  CampingBookingDto,
  PeriodDetailItem,
  PeriodStatisticItem,
  TicketBookingDto,
  TransactionItem,
} from '@/types';

const VisitorPeriodChart = dynamic(
  () => import('@/components/charts/AdminCharts').then((m) => m.VisitorPeriodChart),
  { ssr: false, loading: () => <LoadingSkeleton rows={3} /> }
);

const RevenuePeriodChart = dynamic(
  () => import('@/components/charts/AdminCharts').then((m) => m.RevenuePeriodChart),
  { ssr: false, loading: () => <LoadingSkeleton rows={3} /> }
);

type ReportTab = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'visitor' | 'camping' | 'transaction';

interface PeriodResponse {
  granularity: string;
  items: PeriodStatisticItem[];
  details?: PeriodDetailItem[];
}

interface VisitorReportResponse {
  summary: {
    total_booking_tiket: number;
    total_pengunjung_dipesan: number;
    total_pengunjung_checkin_aktual: number;
    checkin_domestik: number;
    checkin_mancanegara: number;
    booking_belum_bayar: number;
    booking_dibatalkan: number;
    booking_kedaluwarsa: number;
  };
  bookings: TicketBookingDto[];
}

interface CampingReportResponse {
  summary: {
    total_reservasi: number;
    total_area_malam_aktif: number;
    pendapatan_camping_lunas: number;
    reservasi_belum_bayar: number;
    kedatangan_dikonfirmasi: number;
    reservasi_dibatalkan: number;
    reservasi_kedaluwarsa: number;
  };
  items: CampingBookingDto[];
}

interface TransactionReportResponse {
  summary: {
    total_transaksi_lunas: number;
    pendapatan_tiket: number;
    pendapatan_camping: number;
    total_pendapatan: number;
  };
  items: TransactionItem[];
}

export function ReportsClient({
  isSuperAdmin = false,
  pricing = { domestik: 5000, mancanegara: 25000, camping_per_area_malam: 10000 },
}: {
  isSuperAdmin?: boolean;
  pricing?: {
    domestik: number;
    mancanegara: number;
    camping_per_area_malam: number;
  };
}) {
  const [tab, setTab] = React.useState<ReportTab>('daily');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [jenisBooking, setJenisBooking] = React.useState('');

  const [loading, setLoading] = React.useState(true);
  const [exporting, setExporting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [loadedReport, setLoadedReport] = React.useState<{
    tab: ReportTab;
    data: unknown;
  } | null>(null);
  const activeRequestIdRef = React.useRef(0);

  const loadReport = React.useCallback(async () => {
    const requestId = ++activeRequestIdRef.current;
    const requestedTab = tab;
    setLoading(true);
    setErrorMsg('');
    setLoadedReport(null);
    try {
      const qs = new URLSearchParams({ type: requestedTab });
      if (dateFrom) qs.set('date_from', dateFrom);
      if (dateTo) qs.set('date_to', dateTo);
      if (jenisBooking) qs.set('jenis_booking', jenisBooking);

      const res = await fetch(`/api/admin/reports?${qs.toString()}`);
      const json = (await res.json()) as ApiResponse<unknown>;
      if (requestId !== activeRequestIdRef.current) return;
      if (!res.ok || !json.success || !json.data) {
        setErrorMsg(json.message || 'Gagal memuat laporan.');
        return;
      }
      setLoadedReport({ tab: requestedTab, data: json.data });
    } catch {
      if (requestId !== activeRequestIdRef.current) return;
      setErrorMsg('Gagal menghubungi server laporan.');
    } finally {
      if (requestId === activeRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [tab, dateFrom, dateTo, jenisBooking]);

  React.useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const handleTabChange = (nextTab: ReportTab) => {
    if (nextTab === tab) return;
    setLoading(true);
    setErrorMsg('');
    setLoadedReport(null);
    setTab(nextTab);
  };

  const reportData = loadedReport && loadedReport.tab === tab ? loadedReport.data : null;

  const periodLabel = `${dateFrom || 'Awal'} s/d ${dateTo || 'Sekarang'}`;

  const handleExportExcel = async () => {
    if (!reportData) return;
    setExporting(true);
    try {
      const today = todayWitaDate();
      if (tab === 'daily' || tab === 'weekly' || tab === 'monthly' || tab === 'yearly') {
        const d = reportData as PeriodResponse;
        const items = Array.isArray(d.items) ? d.items : [];
        const details = Array.isArray(d.details) ? d.details : [];
        const totTiketLunas = items.reduce((acc, i) => acc + i.pendapatan_tiket_lunas, 0);
        const totCampingLunas = items.reduce((acc, i) => acc + i.pendapatan_camping_lunas, 0);
        const totLunas = items.reduce((acc, i) => acc + i.total_pendapatan_lunas, 0);
        const totCheckin = items.reduce((acc, i) => acc + i.total_pengunjung_checkin, 0);
        const totalBelumLunas = details
          .filter(
            (r) =>
              r.status_pembayaran !== 'LUNAS' &&
              r.status_booking !== 'DIBATALKAN' &&
              r.status_booking !== 'KEDALUWARSA'
          )
          .reduce((acc, r) => acc + r.total_harga_tiket + r.total_harga_camping, 0);
        const totalKeseluruhanLunas = totTiketLunas + totCampingLunas;

        const summaryColumns = [
          { header: 'Periode', key: 'periode', width: 16 },
          { header: 'Booking Tiket', key: 'jumlah_booking_tiket', width: 16 },
          { header: 'Reservasi Camping', key: 'jumlah_booking_camping', width: 18 },
          { header: 'Check-in Domestik', key: 'pengunjung_checkin_domestik', width: 18 },
          { header: 'Check-in Mancanegara', key: 'pengunjung_checkin_mancanegara', width: 20 },
          { header: 'Total Check-in Aktual', key: 'total_pengunjung_checkin', width: 20 },
          { header: 'Pendapatan Tiket (LUNAS)', key: 'pendapatan_tiket_lunas', width: 24, isCurrency: true },
          { header: 'Pendapatan Camping (LUNAS)', key: 'pendapatan_camping_lunas', width: 26, isCurrency: true },
          { header: 'Total Pendapatan (LUNAS)', key: 'total_pendapatan_lunas', width: 24, isCurrency: true },
        ];

        if (isSuperAdmin && (tab === 'daily' || tab === 'weekly' || tab === 'monthly')) {
          await exportReportToExcel({
            fileName: `Tahura-Nuraksa-Laporan-${tab}-${today}.xlsx`,
            sheetName: `Rincian ${tab}`,
            reportTitle: `LAPORAN RINCIAN ${tab.toUpperCase()} SUPER ADMIN`,
            periodLabel,
            summaryRows: [
              { label: 'Jumlah Baris Rincian', value: details.length },
              { label: 'Total Pengunjung Check-in Aktual', value: totCheckin },
              {
                label: 'Harga ticket pengunjung',
                value: `Domestik ${formatRupiah(pricing.domestik)}/orang | Mancanegara ${formatRupiah(pricing.mancanegara)}/orang`,
              },
              {
                label: 'Harga reservasi camping',
                value: `${formatRupiah(pricing.camping_per_area_malam)}/area/malam`,
              },
              { label: 'Total pendapatan ticket pengunjung', value: totTiketLunas, isCurrency: true },
              { label: 'Total pendapatan reservasi camping', value: totCampingLunas, isCurrency: true },
              { label: 'Total Pendapatan LUNAS', value: totLunas, isCurrency: true },
              { label: 'Total BELUM LUNAS', value: totalBelumLunas, isCurrency: true },
              {
                label: 'Total Keseluruhan (ticket pengunjung + Reservasi camping yang sudah lunas)',
                value: totalKeseluruhanLunas,
                isCurrency: true,
              },
            ],
            columns: [
              { header: 'Tanggal/Bulan/Tahun', key: 'tanggal_tampil', width: 24 },
              { header: 'Kode Transaksi', key: 'kode_transaksi', width: 22 },
              { header: 'Kode Booking', key: 'kode_booking', width: 22 },
              { header: 'Nama Pemesan', key: 'nama_pemesan', width: 24 },
              { header: 'Alamat', key: 'alamat', width: 32 },
              { header: 'Nomor HP', key: 'nomor_hp', width: 18 },
              { header: 'Jam Masuk (Check-in)', key: 'jam_masuk', width: 18 },
              { header: 'Jenis Layanan', key: 'jenis_layanan', width: 14 },
              { header: 'Tiket Domestik (Org)', key: 'jumlah_domestik', width: 18 },
              { header: 'Tiket Mancanegara (Org)', key: 'jumlah_mancanegara', width: 22 },
              { header: 'Jml Tiket & Camping', key: 'detail_jumlah', width: 28 },
              { header: 'Harga', key: 'harga_satuan_label', width: 26 },
              { header: 'Total Harga Tiket', key: 'total_harga_tiket', width: 20, isCurrency: true },
              { header: 'Total Harga Camping', key: 'total_harga_camping', width: 22, isCurrency: true },
              { header: 'Status Pembayaran', key: 'status_pembayaran', width: 18 },
            ],
            rows: details as unknown as Array<Record<string, unknown>>,
            extraSheets: [
              {
                sheetName: `Rekap ${tab}`,
                reportTitle: `REKAP STATISTIK ${tab.toUpperCase()}`,
                columns: summaryColumns,
                rows: items as unknown as Array<Record<string, unknown>>,
              },
            ],
          });
        } else {
          await exportReportToExcel({
            fileName: `Tahura-Nuraksa-Statistik-${tab}-${today}.xlsx`,
            sheetName: `Statistik ${tab}`,
            reportTitle: `LAPORAN STATISTIK ${tab.toUpperCase()}`,
            periodLabel,
            summaryRows: [
              { label: 'Total Pengunjung Check-in Aktual', value: totCheckin },
              { label: 'Total Pendapatan LUNAS', value: totLunas },
            ],
            columns: summaryColumns,
            rows: items as unknown as Array<Record<string, unknown>>,
          });
        }
      } else if (tab === 'visitor') {
        const d = reportData as VisitorReportResponse;
        const summary = d.summary || {
          total_booking_tiket: 0,
          total_pengunjung_dipesan: 0,
          total_pengunjung_checkin_aktual: 0,
          booking_belum_bayar: 0,
          booking_dibatalkan: 0,
        };
        const bookings = Array.isArray(d.bookings) ? d.bookings : [];
        await exportReportToExcel({
          fileName: `Tahura-Nuraksa-Laporan-Tiket-${today}.xlsx`,
          sheetName: 'Booking Tiket',
          reportTitle: 'LAPORAN BOOKING TIKET DAN PENGUNJUNG AKTUAL',
          periodLabel,
          summaryRows: [
            { label: 'Total Booking Tiket', value: summary.total_booking_tiket },
            { label: 'Total Pengunjung Dipesan', value: summary.total_pengunjung_dipesan },
            { label: 'Pengunjung Check-in Aktual', value: summary.total_pengunjung_checkin_aktual },
            { label: 'Booking Belum Bayar', value: summary.booking_belum_bayar },
            { label: 'Booking Dibatalkan', value: summary.booking_dibatalkan },
          ],
          columns: [
            { header: 'Kode Booking', key: 'booking_code', width: 22 },
            { header: 'Tanggal Kunjungan', key: 'tanggal_kunjungan', width: 18 },
            { header: 'Nama Pemesan', key: 'nama_pemesan', width: 24 },
            { header: 'Domestik', key: 'jumlah_domestik', width: 12 },
            { header: 'Mancanegara', key: 'jumlah_mancanegara', width: 14 },
            { header: 'Total Biaya', key: 'total_biaya', width: 18, isCurrency: true },
            { header: 'Status Booking', key: 'status_booking', width: 22 },
            { header: 'Status Bayar', key: 'status_pembayaran', width: 16 },
          ],
          rows: bookings as unknown as Array<Record<string, unknown>>,
        });
      } else if (tab === 'camping') {
        const d = reportData as CampingReportResponse;
        const summary = d.summary || {
          total_reservasi: 0,
          total_area_malam_aktif: 0,
          pendapatan_camping_lunas: 0,
          reservasi_belum_bayar: 0,
        };
        const items = Array.isArray(d.items) ? d.items : [];
        await exportReportToExcel({
          fileName: `Tahura-Nuraksa-Laporan-Camping-${today}.xlsx`,
          sheetName: 'Reservasi Camping',
          reportTitle: 'LAPORAN RESERVASI LAHAN KEMAH',
          periodLabel,
          summaryRows: [
            { label: 'Total Reservasi', value: summary.total_reservasi },
            { label: 'Total Area x Malam Aktif', value: summary.total_area_malam_aktif },
            { label: 'Pendapatan Camping LUNAS', value: summary.pendapatan_camping_lunas },
            { label: 'Belum Bayar', value: summary.reservasi_belum_bayar },
          ],
          columns: [
            { header: 'Kode Camping', key: 'camping_booking_code', width: 22 },
            { header: 'Check-in', key: 'tanggal_checkin', width: 14 },
            { header: 'Check-out', key: 'tanggal_checkout', width: 14 },
            { header: 'Malam', key: 'jumlah_malam', width: 10 },
            { header: 'Area', key: 'jumlah_area', width: 10 },
            { header: 'Total Biaya', key: 'total_biaya', width: 18, isCurrency: true },
            { header: 'Status Booking', key: 'status_booking', width: 22 },
            { header: 'Status Bayar', key: 'status_pembayaran', width: 16 },
          ],
          rows: items as unknown as Array<Record<string, unknown>>,
        });
      } else {
        const d = reportData as TransactionReportResponse;
        const summary = d.summary || {
          total_transaksi_lunas: 0,
          pendapatan_tiket: 0,
          pendapatan_camping: 0,
          total_pendapatan: 0,
        };
        const items = Array.isArray(d.items) ? d.items : [];
        await exportReportToExcel({
          fileName: `Tahura-Nuraksa-Transaksi-Tunai-${today}.xlsx`,
          sheetName: 'Transaksi Tunai',
          reportTitle: 'LAPORAN TRANSAKSI TUNAI (LUNAS)',
          periodLabel,
          summaryRows: [
            { label: 'Transaksi LUNAS', value: summary.total_transaksi_lunas },
            { label: 'Pendapatan Tiket', value: summary.pendapatan_tiket },
            { label: 'Pendapatan Camping', value: summary.pendapatan_camping },
            { label: 'Total Pendapatan', value: summary.total_pendapatan },
          ],
          columns: [
            { header: 'Tanggal', key: 'tanggal_transaksi', width: 14 },
            { header: 'Kode Booking', key: 'booking_code', width: 22 },
            { header: 'Jenis', key: 'jenis_booking', width: 12 },
            { header: 'Tagihan', key: 'total_tagihan', width: 18, isCurrency: true },
            { header: 'Uang Diterima', key: 'uang_diterima', width: 18, isCurrency: true },
            { header: 'Kembalian', key: 'uang_kembalian', width: 18, isCurrency: true },
            { header: 'Petugas', key: 'petugas_nama', width: 20 },
            { header: 'Status', key: 'status_transaksi', width: 14 },
          ],
          rows: items as unknown as Array<Record<string, unknown>>,
        });
      }
    } finally {
      setExporting(false);
    }
  };

  const tabs: Array<{ id: ReportTab; label: string }> = [
    { id: 'daily', label: 'Harian' },
    { id: 'weekly', label: 'Mingguan' },
    { id: 'monthly', label: 'Bulanan' },
    { id: 'yearly', label: 'Tahunan' },
    { id: 'visitor', label: 'Booking & Pengunjung' },
    { id: 'camping', label: 'Camping' },
    { id: 'transaction', label: 'Transaksi Tunai' },
  ];

  const isPeriodTab = tab === 'daily' || tab === 'weekly' || tab === 'monthly' || tab === 'yearly';

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
            Laporan dan Analitik Tahura Nuraksa
          </h1>
          <p className="font-body text-body-sm text-text-gray mt-1">
            Statistik terpisah antara jumlah booking dan pengunjung check-in aktual. Pendapatan
            hanya menghitung transaksi berstatus LUNAS.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <Button variant="secondary" size="sm" loading={exporting} onClick={() => void handleExportExcel()}>
            <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
            <span>Ekspor Excel</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak Laporan</span>
          </Button>
        </div>
      </div>

      {/* Tabs & Filters */}
      <Card variant="white" className="p-gutter-lg space-y-gutter-md no-print">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori laporan">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => handleTabChange(t.id)}
              className={`min-h-[40px] rounded-full px-4 py-1.5 font-label text-label-sm transition-colors ${
                tab === t.id
                  ? 'bg-deep-navy text-golden-yellow'
                  : 'bg-soft-gray text-deep-navy hover:bg-forest-green hover:text-on-forest-green'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm items-end pt-2 border-t border-light-outline-variant/40">
          <div>
            <label htmlFor="rep-from" className="block font-label text-label-sm text-deep-navy mb-1">
              Dari Tanggal
            </label>
            <input
              id="rep-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </div>
          <div>
            <label htmlFor="rep-to" className="block font-label text-label-sm text-deep-navy mb-1">
              Sampai Tanggal
            </label>
            <input
              id="rep-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </div>
          {tab === 'transaction' && (
            <div>
              <label htmlFor="rep-jenis" className="block font-label text-label-sm text-deep-navy mb-1">
                Jenis Layanan
              </label>
              <select
                id="rep-jenis"
                value={jenisBooking}
                onChange={(e) => setJenisBooking(e.target.value)}
                className="w-full min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
              >
                <option value="">Semua</option>
                <option value="TIKET">TIKET</option>
                <option value="CAMPING">CAMPING</option>
              </select>
            </div>
          )}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void loadReport()}>
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Terapkan</span>
            </Button>
          </div>
        </div>
      </Card>

      {loading && <LoadingSkeleton rows={5} />}
      {!loading && errorMsg && <ErrorState message={errorMsg} onRetry={() => void loadReport()} />}

      {!loading && !errorMsg && reportData !== null && isPeriodTab && (
        <PeriodReportSection
          items={Array.isArray((reportData as PeriodResponse).items) ? (reportData as PeriodResponse).items : []}
          details={Array.isArray((reportData as PeriodResponse).details) ? (reportData as PeriodResponse).details : []}
          showDetails={isSuperAdmin && (tab === 'daily' || tab === 'weekly' || tab === 'monthly')}
        />
      )}

      {!loading && !errorMsg && reportData !== null && tab === 'visitor' && (
        <VisitorReportSection data={reportData as VisitorReportResponse} />
      )}

      {!loading && !errorMsg && reportData !== null && tab === 'camping' && (
        <CampingReportSection data={reportData as CampingReportResponse} />
      )}

      {!loading && !errorMsg && reportData !== null && tab === 'transaction' && (
        <TransactionReportSection data={reportData as TransactionReportResponse} />
      )}
    </div>
  );
}

function PeriodReportSection({
  items,
  details = [],
  showDetails = false,
}: {
  items: PeriodStatisticItem[];
  details?: PeriodDetailItem[];
  showDetails?: boolean;
}) {
  if (items.length === 0 && (!showDetails || details.length === 0)) {
    return (
      <EmptyState
        title="Belum Ada Data Statistik"
        description="Belum terdapat data booking, check-in, atau transaksi pada periode yang dipilih."
      />
    );
  }

  return (
    <div className="space-y-gutter-lg">
      {items.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg no-print">
          <Card variant="white" className="p-gutter-xl space-y-gutter-sm">
            <h2 className="font-headline text-title-lg text-deep-navy">
              Grafik Pengunjung Check-in vs Booking
            </h2>
            <VisitorPeriodChart data={items} />
          </Card>
          <Card variant="white" className="p-gutter-xl space-y-gutter-sm">
            <h2 className="font-headline text-title-lg text-deep-navy">
              Grafik Pendapatan (LUNAS)
            </h2>
            <RevenuePeriodChart data={items} />
          </Card>
        </div>
      )}

      {items.length > 0 && (
        <Card variant="white" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                  <th className="px-4 py-3">Periode</th>
                  <th className="px-4 py-3">Booking Tiket</th>
                  <th className="px-4 py-3">Reservasi Camping</th>
                  <th className="px-4 py-3">Check-in Aktual</th>
                  <th className="px-4 py-3">Pendapatan Tiket</th>
                  <th className="px-4 py-3">Pendapatan Camping</th>
                  <th className="px-4 py-3">Total LUNAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {items.map((r) => (
                  <tr key={r.periode}>
                    <td className="px-4 py-3 font-mono font-semibold">{r.periode}</td>
                    <td className="px-4 py-3 tabular-nums">{r.jumlah_booking_tiket}</td>
                    <td className="px-4 py-3 tabular-nums">{r.jumlah_booking_camping}</td>
                    <td className="px-4 py-3 tabular-nums font-semibold text-forest-green">
                      {r.total_pengunjung_checkin} org (D:{r.pengunjung_checkin_domestik}, M:
                      {r.pengunjung_checkin_mancanegara})
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatRupiah(r.pendapatan_tiket_lunas)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">
                      {formatRupiah(r.pendapatan_camping_lunas)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums font-semibold text-forest-green">
                      {formatRupiah(r.total_pendapatan_lunas)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {showDetails && (
        <Card variant="white" className="overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-lg text-deep-navy">
                Rincian Pemesanan, Check-in, dan Transaksi (Super Admin)
              </h2>
              <p className="font-body text-label-sm text-text-gray">
                Menampilkan {details.length} data pemesanan tiket dan reservasi camping beserta
                jam masuk check-in.
              </p>
            </div>
          </div>

          {details.length === 0 ? (
            <div className="p-gutter-lg text-body-sm text-text-gray">
              Belum ada rincian pemesanan pada periode yang dipilih.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="bg-soft-gray text-deep-navy font-label text-label-sm whitespace-nowrap">
                    <th className="px-4 py-3">Tanggal/Bulan/Tahun</th>
                    <th className="px-4 py-3">Kode Transaksi</th>
                    <th className="px-4 py-3">Nama Pemesan</th>
                    <th className="px-4 py-3">Alamat</th>
                    <th className="px-4 py-3">Nomor HP</th>
                    <th className="px-4 py-3">Jam Masuk</th>
                    <th className="px-4 py-3">Jml Orang (Tiket / Camping)</th>
                    <th className="px-4 py-3">Harga</th>
                    <th className="px-4 py-3">Total Harga Tiket</th>
                    <th className="px-4 py-3">Total Harga Camping</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  {details.map((row) => (
                    <tr key={`${row.jenis_layanan}-${row.kode_booking}`}>
                      <td className="px-4 py-3 whitespace-nowrap font-mono">
                        {row.tanggal_tampil}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="block font-mono font-semibold text-deep-navy">
                          {row.kode_transaksi}
                        </span>
                        <span className="block font-mono text-label-sm text-text-gray">
                          {row.kode_booking}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-deep-navy whitespace-nowrap">
                        {row.nama_pemesan || '-'}
                      </td>
                      <td className="px-4 py-3 min-w-[200px] text-text-gray">{row.alamat}</td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono">{row.nomor_hp}</td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-forest-green">
                        {row.jam_masuk}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.detail_jumlah}</td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono">
                        {row.harga_satuan_label}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono tabular-nums font-semibold text-deep-navy">
                        {formatRupiah(row.total_harga_tiket)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono tabular-nums font-semibold text-deep-navy">
                        {formatRupiah(row.total_harga_camping)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={row.status_pembayaran} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function VisitorReportSection({ data }: { data: VisitorReportResponse }) {
  const summary = data?.summary || {
    total_booking_tiket: 0,
    total_pengunjung_dipesan: 0,
    total_pengunjung_checkin_aktual: 0,
    checkin_domestik: 0,
    checkin_mancanegara: 0,
    booking_belum_bayar: 0,
    booking_dibatalkan: 0,
    booking_kedaluwarsa: 0,
  };
  const bookings = Array.isArray(data?.bookings) ? data.bookings : [];

  return (
    <div className="space-y-gutter-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Total Booking Tiket</span>
          <p className="font-headline text-headline-md text-deep-navy tabular-nums mt-1">
            {summary.total_booking_tiket}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Pengunjung Check-in Aktual</span>
          <p className="font-headline text-headline-md text-forest-green tabular-nums mt-1">
            {summary.total_pengunjung_checkin_aktual} org
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Belum Dibayar</span>
          <p className="font-headline text-headline-md text-warm-amber tabular-nums mt-1">
            {summary.booking_belum_bayar}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Dibatalkan / Kedaluwarsa</span>
          <p className="font-headline text-headline-md text-error tabular-nums mt-1">
            {summary.booking_dibatalkan} / {summary.booking_kedaluwarsa}
          </p>
        </Card>
      </div>

      <Card variant="white" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Pemesan</th>
                <th className="px-4 py-3">Pengunjung</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {bookings.map((b) => (
                <tr key={b.booking_id}>
                  <td className="px-4 py-3 font-mono">{b.booking_code}</td>
                  <td className="px-4 py-3">{b.tanggal_kunjungan}</td>
                  <td className="px-4 py-3">{b.nama_pemesan}</td>
                  <td className="px-4 py-3 tabular-nums">{b.total_pengunjung} org</td>
                  <td className="px-4 py-3 font-mono tabular-nums">
                    {formatRupiah(b.total_biaya)}
                  </td>
                  <td className="px-4 py-3 flex gap-1">
                    <StatusBadge status={b.status_pembayaran} />
                    <StatusBadge status={b.status_booking} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function CampingReportSection({ data }: { data: CampingReportResponse }) {
  const summary = data?.summary || {
    total_reservasi: 0,
    total_area_malam_aktif: 0,
    pendapatan_camping_lunas: 0,
    reservasi_belum_bayar: 0,
    kedatangan_dikonfirmasi: 0,
    reservasi_dibatalkan: 0,
    reservasi_kedaluwarsa: 0,
  };
  const items = Array.isArray(data?.items) ? data.items : [];

  return (
    <div className="space-y-gutter-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Total Reservasi</span>
          <p className="font-headline text-headline-md text-deep-navy tabular-nums mt-1">
            {summary.total_reservasi}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Pendapatan LUNAS</span>
          <p className="font-headline text-headline-md text-forest-green tabular-nums mt-1">
            {formatRupiah(summary.pendapatan_camping_lunas)}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Belum Dibayar</span>
          <p className="font-headline text-headline-md text-warm-amber tabular-nums mt-1">
            {summary.reservasi_belum_bayar}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Tiba / Batal</span>
          <p className="font-headline text-headline-md text-deep-navy tabular-nums mt-1">
            {summary.kedatangan_dikonfirmasi} / {summary.reservasi_dibatalkan}
          </p>
        </Card>
      </div>

      <Card variant="white" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Check-in / Out</th>
                <th className="px-4 py-3">Area x Malam</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {items.map((c) => (
                <tr key={c.camping_booking_id}>
                  <td className="px-4 py-3 font-mono">{c.camping_booking_code}</td>
                  <td className="px-4 py-3">
                    {c.tanggal_checkin} s/d {c.tanggal_checkout}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {c.jumlah_area} area x {c.jumlah_malam} malam
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums">
                    {formatRupiah(c.total_biaya)}
                  </td>
                  <td className="px-4 py-3 flex gap-1">
                    <StatusBadge status={c.status_pembayaran} />
                    <StatusBadge status={c.status_booking} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function TransactionReportSection({ data }: { data: TransactionReportResponse }) {
  const summary = data?.summary || {
    total_transaksi_lunas: 0,
    pendapatan_tiket: 0,
    pendapatan_camping: 0,
    total_pendapatan: 0,
  };
  const items = Array.isArray(data?.items) ? data.items : [];

  return (
    <div className="space-y-gutter-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <Card variant="navy" className="p-gutter-lg">
          <span className="font-label text-label-sm text-sage-green">Transaksi LUNAS</span>
          <p className="font-headline text-headline-md text-golden-yellow tabular-nums mt-1">
            {summary.total_transaksi_lunas}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Pendapatan Tiket</span>
          <p className="font-headline text-title-lg text-forest-green tabular-nums mt-1">
            {formatRupiah(summary.pendapatan_tiket)}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Pendapatan Camping</span>
          <p className="font-headline text-title-lg text-forest-green tabular-nums mt-1">
            {formatRupiah(summary.pendapatan_camping)}
          </p>
        </Card>
        <Card variant="white" className="p-gutter-lg">
          <span className="font-label text-label-sm text-text-gray">Total Pendapatan</span>
          <p className="font-headline text-title-lg text-deep-navy tabular-nums mt-1">
            {formatRupiah(summary.total_pendapatan)}
          </p>
        </Card>
      </div>

      <Card variant="white" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Kode Booking</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Tagihan</th>
                <th className="px-4 py-3">Diterima</th>
                <th className="px-4 py-3">Kembalian</th>
                <th className="px-4 py-3">Petugas</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {items.map((t) => (
                <tr key={t.transaksi_id}>
                  <td className="px-4 py-3 font-mono">{t.tanggal_transaksi}</td>
                  <td className="px-4 py-3 font-mono">{t.booking_code}</td>
                  <td className="px-4 py-3">{t.jenis_booking}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">
                    {formatRupiah(t.total_tagihan)}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums">
                    {formatRupiah(t.uang_diterima)}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums">
                    {formatRupiah(t.uang_kembalian)}
                  </td>
                  <td className="px-4 py-3">{t.petugas_nama}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status_transaksi} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
