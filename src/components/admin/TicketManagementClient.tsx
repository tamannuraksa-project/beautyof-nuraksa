'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, RefreshCw, Search, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { InputField, TextareaField } from '@/components/ui/FormField';
import { AlertBanner, EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { formatRupiah, formatWitaDateLabel, formatWitaDateTimeLabel } from '@/lib/formatting';
import type { ApiResponse, PaginatedResult, TicketBookingDto } from '@/types';

export function TicketManagementClient({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [search, setSearch] = React.useState('');
  const [dateFrom, setDateFrom] = React.useState('');
  const [dateTo, setDateTo] = React.useState('');
  const [statusBooking, setStatusBooking] = React.useState('');
  const [statusPembayaran, setStatusPembayaran] = React.useState('');
  const [page, setPage] = React.useState(1);

  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [actionMsg, setActionMsg] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [data, setData] = React.useState<PaginatedResult<TicketBookingDto> | null>(null);

  const [detailItem, setDetailItem] = React.useState<TicketBookingDto | null>(null);
  const [cancelTarget, setCancelTarget] = React.useState<TicketBookingDto | null>(null);
  const [cancelReason, setCancelReason] = React.useState('');
  const [busyId, setBusyId] = React.useState<string>('');

  const loadBookings = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: '15',
      });
      if (search.trim()) qs.set('search', search.trim());
      if (dateFrom) qs.set('date_from', dateFrom);
      if (dateTo) qs.set('date_to', dateTo);
      if (statusBooking) qs.set('status_booking', statusBooking);
      if (statusPembayaran) qs.set('status_pembayaran', statusPembayaran);

      const res = await fetch(`/api/admin/bookings/ticket?${qs.toString()}`);
      const json = (await res.json()) as ApiResponse<PaginatedResult<TicketBookingDto>>;
      if (!res.ok || !json.success || !json.data) {
        setErrorMsg(json.message || 'Gagal memuat daftar booking tiket.');
        return;
      }
      setData(json.data);
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, [page, search, dateFrom, dateTo, statusBooking, statusPembayaran]);

  React.useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCheckIn = async (booking: TicketBookingDto) => {
    setActionMsg(null);
    setBusyId(booking.booking_id);
    try {
      const res = await fetch('/api/admin/bookings/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'checkin',
          booking_code: booking.booking_code,
        }),
      });
      const json = (await res.json()) as ApiResponse<unknown>;
      if (!res.ok || !json.success) {
        setActionMsg({ tone: 'error', text: json.message || 'Check-in gagal.' });
        return;
      }
      setActionMsg({
        tone: 'success',
        text: `Check-in booking ${booking.booking_code} berhasil dicatat ke data kunjungan.`,
      });
      void loadBookings();
    } catch {
      setActionMsg({ tone: 'error', text: 'Gagal memproses check-in.' });
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setActionMsg(null);
    setBusyId(cancelTarget.booking_id);
    try {
      const res = await fetch('/api/admin/bookings/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'cancel',
          booking_id: cancelTarget.booking_id,
          alasan: cancelReason.trim(),
        }),
      });
      const json = (await res.json()) as ApiResponse<unknown>;
      if (!res.ok || !json.success) {
        setActionMsg({ tone: 'error', text: json.message || 'Pembatalan gagal.' });
        return;
      }
      setActionMsg({
        tone: 'success',
        text: `Booking ${cancelTarget.booking_code} berhasil dibatalkan.`,
      });
      setCancelTarget(null);
      setCancelReason('');
      void loadBookings();
    } catch {
      setActionMsg({ tone: 'error', text: 'Gagal membatalkan booking.' });
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
            Manajemen Booking Tiket
          </h1>
          <p className="font-body text-body-sm text-text-gray mt-1">
            Kelola pemesanan tiket masuk, verifikasi pembayaran tunai, check-in pengunjung, dan
            pembatalan sesuai kewenangan.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadBookings()}>
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Segarkan</span>
        </Button>
      </div>

      {actionMsg && <AlertBanner tone={actionMsg.tone} message={actionMsg.text} />}

      {/* Filter Bar */}
      <Card variant="white" className="p-gutter-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-sm items-end">
          <div className="lg:col-span-2">
            <InputField
              id="tkt-search"
              label="Cari Kode / Nama / WA"
              placeholder="Contoh: TKT-2026 atau nama"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div>
            <label htmlFor="tkt-from" className="block font-label text-label-sm text-deep-navy mb-1">
              Kunjungan Dari
            </label>
            <input
              id="tkt-from"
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
            <label htmlFor="tkt-to" className="block font-label text-label-sm text-deep-navy mb-1">
              Sampai
            </label>
            <input
              id="tkt-to"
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
            <label htmlFor="tkt-status" className="block font-label text-label-sm text-deep-navy mb-1">
              Status Booking
            </label>
            <select
              id="tkt-status"
              value={statusBooking}
              onChange={(e) => {
                setStatusBooking(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
            >
              <option value="">Semua Status</option>
              <option value="MENUNGGU_KEDATANGAN">Menunggu Kedatangan</option>
              <option value="CHECKED_IN">Sudah Check-in</option>
              <option value="KEDALUWARSA">Kedaluwarsa</option>
              <option value="DIBATALKAN">Dibatalkan</option>
            </select>
          </div>
          <div>
            <label htmlFor="tkt-pay" className="block font-label text-label-sm text-deep-navy mb-1">
              Pembayaran
            </label>
            <select
              id="tkt-pay"
              value={statusPembayaran}
              onChange={(e) => {
                setStatusPembayaran(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
            >
              <option value="">Semua</option>
              <option value="BELUM_BAYAR">Belum Bayar</option>
              <option value="LUNAS">Lunas</option>
              <option value="DIBATALKAN">Dibatalkan</option>
            </select>
          </div>
        </div>
      </Card>

      {loading && <LoadingSkeleton rows={5} />}
      {!loading && errorMsg && <ErrorState message={errorMsg} onRetry={() => void loadBookings()} />}
      {!loading && !errorMsg && data && data.items.length === 0 && (
        <EmptyState
          title="Tidak Ada Booking Tiket"
          description="Belum ada booking tiket yang sesuai dengan filter pencarian Anda."
        />
      )}

      {!loading && !errorMsg && data && data.items.length > 0 && (
        <Card variant="white" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                  <th className="px-4 py-3">Kode Booking</th>
                  <th className="px-4 py-3">Pemesan</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Pengunjung</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {data.items.map((item) => {
                  const canCancel =
                    item.status_booking !== 'CHECKED_IN' &&
                    item.status_booking !== 'DIBATALKAN' &&
                    (item.status_pembayaran !== 'LUNAS' || isSuperAdmin);

                  return (
                    <tr key={item.booking_id} className="hover:bg-cream/60">
                      <td className="px-4 py-3 font-mono text-deep-navy font-medium">
                        {item.booking_code}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-deep-navy block">{item.nama_pemesan}</span>
                        <span className="font-mono text-label-sm text-text-gray">
                          {item.nomor_whatsapp}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatWitaDateLabel(item.tanggal_kunjungan)}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {item.total_pengunjung} org
                        <span className="block text-label-sm text-text-gray">
                          D:{item.jumlah_domestik} / M:{item.jumlah_mancanegara}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold text-forest-green">
                        {formatRupiah(item.total_biaya)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1 items-start">
                          <StatusBadge status={item.status_pembayaran} />
                          <StatusBadge status={item.status_booking} />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setDetailItem(item)}
                            aria-label={`Lihat detail ${item.booking_code}`}
                            className="min-h-[38px] px-2.5 rounded-lg border border-light-outline-variant text-deep-navy hover:bg-soft-gray inline-flex items-center gap-1 text-label-sm"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                            <span>Detail</span>
                          </button>

                          {item.status_pembayaran === 'BELUM_BAYAR' &&
                            item.status_booking === 'MENUNGGU_KEDATANGAN' && (
                              <Link
                                href={`/admin/transaksi?code=${encodeURIComponent(item.booking_code)}`}
                                className="min-h-[38px] px-3 rounded-lg bg-golden-yellow text-on-golden-yellow font-label text-label-sm inline-flex items-center hover:bg-warm-amber"
                              >
                                Bayar Tunai
                              </Link>
                            )}

                          {item.status_pembayaran === 'LUNAS' &&
                            item.status_booking === 'MENUNGGU_KEDATANGAN' && (
                              <Button
                                variant="secondary"
                                size="sm"
                                loading={busyId === item.booking_id}
                                onClick={() => void handleCheckIn(item)}
                              >
                                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                <span>Check-in</span>
                              </Button>
                            )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => {
                                setCancelTarget(item);
                                setCancelReason('');
                              }}
                              aria-label={`Batalkan ${item.booking_code}`}
                              className="min-h-[38px] px-2.5 rounded-lg border border-error/40 text-error hover:bg-red-50 inline-flex items-center gap-1 text-label-sm"
                            >
                              <XCircle className="w-4 h-4" aria-hidden="true" />
                              <span>Batal</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-light-outline-variant/40 flex items-center justify-between text-body-sm">
            <span className="text-text-gray">
              Halaman {data.pagination.page} dari {data.pagination.total_pages} (Total{' '}
              {data.pagination.total} data)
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
                disabled={page >= data.pagination.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={`Detail Booking ${detailItem?.booking_code || ''}`}
      >
        {detailItem && (
          <dl className="divide-y divide-light-outline-variant/40 text-body-sm">
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">ID Booking</dt>
              <dd className="font-mono">{detailItem.booking_id}</dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Pemesan</dt>
              <dd className="font-semibold">{detailItem.nama_pemesan}</dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">WhatsApp</dt>
              <dd className="font-mono">{detailItem.nomor_whatsapp}</dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Tanggal Kunjungan</dt>
              <dd>{formatWitaDateLabel(detailItem.tanggal_kunjungan)}</dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Domestik / Mancanegara</dt>
              <dd>
                {detailItem.jumlah_domestik} ({formatRupiah(detailItem.harga_domestik_snapshot)}) /{' '}
                {detailItem.jumlah_mancanegara} ({formatRupiah(detailItem.harga_mancanegara_snapshot)})
              </dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Total Biaya</dt>
              <dd className="font-headline text-forest-green font-bold">
                {formatRupiah(detailItem.total_biaya)}
              </dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Dibuat / Berlaku Hingga</dt>
              <dd className="text-right">
                {formatWitaDateTimeLabel(detailItem.created_at)}
                <br />
                s/d {formatWitaDateTimeLabel(detailItem.expires_at)}
              </dd>
            </div>
            {detailItem.checked_in_at && (
              <div className="py-2 flex justify-between">
                <dt className="text-text-gray">Waktu Check-in</dt>
                <dd>{formatWitaDateTimeLabel(detailItem.checked_in_at)}</dd>
              </div>
            )}
            {detailItem.catatan && (
              <div className="py-2">
                <dt className="text-text-gray">Catatan</dt>
                <dd className="mt-1 text-deep-navy">{detailItem.catatan}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      {/* Cancel Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={`Batalkan Booking ${cancelTarget?.booking_code || ''}`}
      >
        <form onSubmit={handleConfirmCancel} className="space-y-gutter-md">
          <TextareaField
            id="cancel-ticket-reason"
            label="Alasan Pembatalan"
            required
            placeholder="Jelaskan alasan pembatalan (tercatat dalam log aktivitas)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>
              Batal
            </Button>
            <Button
              type="submit"
              variant="danger"
              loading={Boolean(busyId)}
              disabled={cancelReason.trim().length < 3}
            >
              <Search className="hidden" aria-hidden="true" />
              Konfirmasi Pembatalan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
