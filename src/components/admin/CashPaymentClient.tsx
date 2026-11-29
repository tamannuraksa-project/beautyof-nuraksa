'use client';

import * as React from 'react';
import Link from 'next/link';
import { Banknote, CheckCircle2, Printer, RefreshCw, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { InputField } from '@/components/ui/FormField';
import { AlertBanner, EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import {
  CashPaymentReceiptModal,
  type ReceiptData,
} from '@/components/admin/CashPaymentReceiptModal';
import { formatRupiah, formatWitaDateTimeLabel } from '@/lib/formatting';
import type {
  ApiResponse,
  CashPaymentConfirmationResult,
  PaginatedResult,
  TransactionItem,
} from '@/types';

interface PreparedPayment {
  jenis_booking: 'TIKET' | 'CAMPING';
  booking_id: string;
  booking_code: string;
  nama_pemesan: string;
  total_tagihan: number;
  status_booking: string;
  status_pembayaran: string;
  is_expired: boolean;
  metode_pembayaran: string;
}

export function CashPaymentClient({ initialCode = '' }: { initialCode?: string }) {
  const [lookupCode, setLookupCode] = React.useState(initialCode);
  const [preparing, setPreparing] = React.useState(false);
  const [prepareError, setPrepareError] = React.useState('');
  const [prepared, setPrepared] = React.useState<PreparedPayment | null>(null);

  const [uangDiterima, setUangDiterima] = React.useState('');
  const [catatan, setCatatan] = React.useState('');
  const [paying, setPaying] = React.useState(false);
  const [payFeedback, setPayFeedback] = React.useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [receipt, setReceipt] = React.useState<ReceiptData | null>(null);

  // Riwayat Transaksi
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [jenisFilter, setJenisFilter] = React.useState('');
  const [searchTrx, setSearchTrx] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [loadingList, setLoadingList] = React.useState(true);
  const [listError, setListError] = React.useState('');
  const [trxData, setTrxData] = React.useState<PaginatedResult<TransactionItem> | null>(null);

  const loadTransactions = React.useCallback(async () => {
    setLoadingList(true);
    setListError('');
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '15' });
      if (dateFrom) qs.set('date_from', dateFrom);
      if (dateTo) qs.set('date_to', dateTo);
      if (jenisFilter) qs.set('jenis_booking', jenisFilter);
      if (searchTrx.trim()) qs.set('search', searchTrx.trim());

      const res = await fetch(`/api/admin/payments?${qs.toString()}`);
      const json = (await res.json()) as ApiResponse<PaginatedResult<TransactionItem>>;
      if (!res.ok || !json.success || !json.data) {
        setListError(json.message || 'Gagal memuat riwayat transaksi.');
        return;
      }
      setTrxData(json.data);
    } catch {
      setListError('Gagal menghubungi server transaksi.');
    } finally {
      setLoadingList(false);
    }
  }, [page, dateFrom, dateTo, jenisFilter, searchTrx]);

  const prepareBooking = React.useCallback(async (codeToCheck: string) => {
    const clean = codeToCheck.trim().toUpperCase();
    if (!clean) return;
    setPreparing(true);
    setPrepareError('');
    setPayFeedback(null);
    setPrepared(null);
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'prepare', booking_code: clean }),
      });
      const json = (await res.json()) as ApiResponse<PreparedPayment>;
      if (!res.ok || !json.success || !json.data) {
        setPrepareError(json.message || 'Kode booking tidak ditemukan.');
        return;
      }
      setPrepared(json.data);
      setUangDiterima(String(json.data.total_tagihan));
    } catch {
      setPrepareError('Gagal mencari kode booking.');
    } finally {
      setPreparing(false);
    }
  }, []);

  React.useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  React.useEffect(() => {
    if (initialCode) {
      void prepareBooking(initialCode);
    }
  }, [initialCode, prepareBooking]);

  const numericCash = Number(uangDiterima || 0);
  const totalTagihan = prepared?.total_tagihan ?? 0;
  const isCashInsufficient =
    Boolean(prepared) && (!Number.isFinite(numericCash) || numericCash < totalTagihan);
  const kembalian =
    prepared && Number.isFinite(numericCash) && numericCash >= totalTagihan
      ? numericCash - totalTagihan
      : 0;

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prepared) return;
    if (isCashInsufficient) {
      setPayFeedback({
        tone: 'error',
        text: `Jumlah uang diterima tidak boleh kurang dari total tagihan (${formatRupiah(totalTagihan)}).`,
      });
      return;
    }

    setPaying(true);
    setPayFeedback(null);
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'confirm',
          booking_code: prepared.booking_code,
          uang_diterima: numericCash,
          catatan: catatan.trim(),
        }),
      });
      const json = (await res.json()) as ApiResponse<CashPaymentConfirmationResult>;
      if (!res.ok || !json.success || !json.data) {
        setPayFeedback({ tone: 'error', text: json.message || 'Konfirmasi pembayaran gagal.' });
        return;
      }

      const d = json.data;
      setPayFeedback({
        tone: 'success',
        text: `Pembayaran tunai ${d.pembayaran.booking_code} berhasil dikonfirmasi LUNAS.`,
      });
      setPrepared({ ...prepared, status_pembayaran: 'LUNAS' });
      setReceipt({
        transaksi_id: d.transaksi.transaksi_id,
        pembayaran_id: d.pembayaran.pembayaran_id,
        booking_code: d.pembayaran.booking_code,
        jenis_booking: d.transaksi.jenis_booking,
        nama_pemesan: d.nama_pemesan,
        total_tagihan: d.pembayaran.total_tagihan,
        uang_diterima: d.pembayaran.uang_diterima,
        uang_kembalian: d.pembayaran.uang_kembalian,
        metode_pembayaran: d.pembayaran.metode_pembayaran,
        status_pembayaran: d.pembayaran.status_pembayaran,
        petugas_nama: d.petugas_nama,
        waktu_pembayaran: d.pembayaran.waktu_pembayaran,
        catatan: d.pembayaran.catatan,
      });
      setCatatan('');
      void loadTransactions();
    } catch {
      setPayFeedback({ tone: 'error', text: 'Gagal menghubungi server pembayaran.' });
    } finally {
      setPaying(false);
    }
  };

  const handleOpenReceiptFromRow = (row: TransactionItem) => {
    setReceipt({
      transaksi_id: row.transaksi_id,
      pembayaran_id: row.pembayaran_id,
      booking_code: row.booking_code,
      jenis_booking: row.jenis_booking,
      total_tagihan: row.total_tagihan,
      uang_diterima: row.uang_diterima,
      uang_kembalian: row.uang_kembalian,
      metode_pembayaran: row.metode_pembayaran,
      status_pembayaran: row.status_transaksi,
      petugas_nama: row.petugas_nama,
      waktu_pembayaran: row.waktu_pembayaran,
      catatan: row.catatan,
    });
  };

  const canPayNow =
    Boolean(prepared) &&
    prepared?.status_pembayaran === 'BELUM_BAYAR' &&
    prepared?.status_booking !== 'DIBATALKAN' &&
    !prepared?.is_expired;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
          Pembayaran Tunai dan Riwayat Transaksi
        </h1>
        <p className="font-body text-body-sm text-text-gray mt-1">
          Pembayaran hanya diterima secara tunai di lokasi Tahura Nuraksa. Hitung kembalian,
          konfirmasi LUNAS, dan cetak bukti pembayaran resmi.
        </p>
      </div>

      {/* Kasir Pembayaran Tunai */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start no-print">
        <Card variant="white" className="lg:col-span-5 p-gutter-xl space-y-gutter-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void prepareBooking(lookupCode);
            }}
            className="flex flex-col sm:flex-row gap-2 items-end"
          >
            <div className="flex-1 w-full">
              <InputField
                id="cash-lookup-code"
                label="Kode Booking"
                placeholder="TKT-... atau CMP-..."
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                className="font-mono"
              />
            </div>
            <Button type="submit" variant="secondary" loading={preparing}>
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Cari</span>
            </Button>
          </form>

          {prepareError && <ErrorState title="Booking Tidak Ditemukan" message={prepareError} />}

          {!prepared && !prepareError && (
            <EmptyState
              title="Cari Kode Booking untuk Bayar"
              description="Masukkan kode booking tiket atau reservasi camping yang akan dibayar tunai di loket."
            />
          )}

          {prepared && (
            <div className="border-t border-light-outline-variant/40 pt-gutter-md space-y-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-title-md text-deep-navy font-semibold">
                  {prepared.booking_code}
                </span>
                <div className="flex gap-1.5">
                  <StatusBadge status={prepared.status_pembayaran} />
                  <StatusBadge status={prepared.status_booking} />
                </div>
              </div>
              <dl className="divide-y divide-light-outline-variant/40 text-body-sm">
                <div className="py-2 flex justify-between">
                  <dt className="text-text-gray">Nama Pemesan</dt>
                  <dd className="font-medium">{prepared.nama_pemesan}</dd>
                </div>
                <div className="py-2 flex justify-between">
                  <dt className="text-text-gray">Jenis Booking</dt>
                  <dd className="font-medium">{prepared.jenis_booking}</dd>
                </div>
                <div className="py-2 flex justify-between">
                  <dt className="text-text-gray">Metode</dt>
                  <dd className="font-label text-forest-green">TUNAI DI LOKASI</dd>
                </div>
              </dl>
              {prepared.status_pembayaran === 'LUNAS' && (
                <Link
                  href="/admin/scan-qr"
                  className="min-h-[44px] w-full inline-flex items-center justify-center rounded-full border border-forest-green text-forest-green font-label text-label-sm hover:bg-forest-green hover:text-on-forest-green"
                >
                  Lanjut ke Verifikasi Check-in
                </Link>
              )}
            </div>
          )}
        </Card>

        <Card variant="white" className="lg:col-span-7 p-gutter-xl space-y-gutter-lg">
          <div className="rounded-xl bg-deep-navy text-on-deep-navy p-gutter-lg flex items-center justify-between gap-2">
            <span className="font-label text-label-lg text-sage-green">Total Tagihan</span>
            <span className="font-display text-headline-md text-golden-yellow tabular-nums">
              {formatRupiah(totalTagihan)}
            </span>
          </div>

          {payFeedback && <AlertBanner tone={payFeedback.tone} message={payFeedback.text} />}

          {prepared && !canPayNow && (
            <AlertBanner
              tone="warning"
              message={
                prepared.status_pembayaran === 'LUNAS'
                  ? 'Booking ini sudah berstatus LUNAS dan tidak dapat dibayar dua kali.'
                  : prepared.is_expired
                    ? 'Booking telah kedaluwarsa dan tidak dapat diproses pembayarannya.'
                    : 'Booking ini tidak berada dalam status yang dapat dibayar.'
              }
            />
          )}

          <form onSubmit={handleConfirmPayment} className="space-y-gutter-md">
            <InputField
              id="cash-received-input"
              label="Uang Tunai Diterima (Rp)"
              type="number"
              min={0}
              step={500}
              disabled={!canPayNow || paying}
              value={uangDiterima}
              onChange={(e) => setUangDiterima(e.target.value)}
              error={
                isCashInsufficient
                  ? `Uang diterima kurang dari total tagihan (${formatRupiah(totalTagihan)}).`
                  : undefined
              }
              className="font-headline text-title-lg tabular-nums"
            />

            {canPayNow && (
              <div className="flex flex-wrap gap-2">
                {[totalTagihan, 10000, 20000, 50000, 100000].map((nominal, idx) => (
                  <button
                    key={`${nominal}-${idx}`}
                    type="button"
                    onClick={() => setUangDiterima(String(nominal))}
                    className="min-h-[38px] rounded-full bg-cream border border-light-outline-variant px-3 py-1 font-mono text-label-sm text-deep-navy hover:border-forest-green"
                  >
                    {idx === 0 ? `Uang Pas (${formatRupiah(nominal)})` : formatRupiah(nominal)}
                  </button>
                ))}
              </div>
            )}

            <InputField
              id="cash-note"
              label="Catatan Kasir (Opsional)"
              disabled={!canPayNow || paying}
              placeholder="Catatan transaksi tunai"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />

            <div className="rounded-xl bg-cream p-gutter-lg border border-light-outline-variant/60 flex items-center justify-between gap-2">
              <span className="font-label text-label-lg text-deep-navy">Uang Kembalian</span>
              <span className="font-headline text-headline-md text-forest-green tabular-nums">
                {formatRupiah(kembalian)}
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={paying}
              disabled={!canPayNow || isCashInsufficient}
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>Konfirmasi Pembayaran Tunai (LUNAS)</span>
            </Button>
          </form>
        </Card>
      </div>

      {/* Riwayat Transaksi */}
      <Card variant="white" className="p-gutter-xl space-y-gutter-lg no-print">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-2">
            <Banknote className="w-5 h-5 text-forest-green" aria-hidden="true" />
            <h2 className="font-headline text-title-lg text-deep-navy">Riwayat Transaksi Tunai</h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadTransactions()}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Segarkan</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm items-end">
          <InputField
            id="trx-search"
            label="Cari Kode / Petugas"
            placeholder="Kode booking atau nama petugas"
            value={searchTrx}
            onChange={(e) => {
              setSearchTrx(e.target.value);
              setPage(1);
            }}
          />
          <div>
            <label htmlFor="trx-from" className="block font-label text-label-sm text-deep-navy mb-1">
              Tanggal Dari
            </label>
            <input
              id="trx-from"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </div>
          <div>
            <label htmlFor="trx-to" className="block font-label text-label-sm text-deep-navy mb-1">
              Sampai
            </label>
            <input
              id="trx-to"
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </div>
          <div>
            <label htmlFor="trx-jenis" className="block font-label text-label-sm text-deep-navy mb-1">
              Jenis Transaksi
            </label>
            <select
              id="trx-jenis"
              value={jenisFilter}
              onChange={(e) => {
                setJenisFilter(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
            >
              <option value="">Semua Jenis</option>
              <option value="TIKET">TIKET</option>
              <option value="CAMPING">CAMPING</option>
            </select>
          </div>
        </div>

        {loadingList && <LoadingSkeleton rows={4} />}
        {!loadingList && listError && (
          <ErrorState message={listError} onRetry={() => void loadTransactions()} />
        )}
        {!loadingList && !listError && trxData && trxData.items.length === 0 && (
          <EmptyState
            title="Belum Ada Transaksi Tunai"
            description="Transaksi pembayaran tunai yang sudah dikonfirmasi akan tercatat di sini."
          />
        )}

        {!loadingList && !listError && trxData && trxData.items.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                    <th className="px-4 py-3">Waktu (WITA)</th>
                    <th className="px-4 py-3">Kode Booking</th>
                    <th className="px-4 py-3">Jenis</th>
                    <th className="px-4 py-3">Tagihan</th>
                    <th className="px-4 py-3">Diterima</th>
                    <th className="px-4 py-3">Kembalian</th>
                    <th className="px-4 py-3">Petugas</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Bukti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  {trxData.items.map((row) => (
                    <tr key={row.transaksi_id} className="hover:bg-cream/60">
                      <td className="px-4 py-3 font-mono text-label-sm whitespace-nowrap">
                        {formatWitaDateTimeLabel(row.waktu_pembayaran)}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-deep-navy">
                        {row.booking_code}
                      </td>
                      <td className="px-4 py-3">{row.jenis_booking}</td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold">
                        {formatRupiah(row.total_tagihan)}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums">
                        {formatRupiah(row.uang_diterima)}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-forest-green">
                        {formatRupiah(row.uang_kembalian)}
                      </td>
                      <td className="px-4 py-3">{row.petugas_nama}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status_transaksi} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenReceiptFromRow(row)}
                        >
                          <Printer className="w-4 h-4" aria-hidden="true" />
                          <span>Bukti</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between text-body-sm pt-2">
              <span className="text-text-gray">
                Halaman {trxData.pagination.page} dari {trxData.pagination.total_pages}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= trxData.pagination.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <CashPaymentReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
