'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, RefreshCw, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { InputField, TextareaField } from '@/components/ui/FormField';
import { AlertBanner, EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { formatRupiah, formatWitaDateLabel, formatWitaDateTimeLabel } from '@/lib/formatting';
import type { ApiResponse, CampingBookingDto, PaginatedResult } from '@/types';

export function CampingManagementClient({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [search, setSearch] = React.useState('');
  const [checkinFrom, setCheckinFrom] = React.useState('');
  const [checkoutTo, setCheckoutTo] = React.useState('');
  const [statusBooking, setStatusBooking] = React.useState('');
  const [statusPembayaran, setStatusPembayaran] = React.useState('');
  const [page, setPage] = React.useState(1);

  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [actionMsg, setActionMsg] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [data, setData] = React.useState<PaginatedResult<CampingBookingDto> | null>(null);

  const [detailItem, setDetailItem] = React.useState<CampingBookingDto | null>(null);
  const [cancelTarget, setCancelTarget] = React.useState<CampingBookingDto | null>(null);
  const [cancelReason, setCancelReason] = React.useState('');
  const [busyId, setBusyId] = React.useState('');

  const loadCamping = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '15' });
      if (search.trim()) qs.set('search', search.trim());
      if (checkinFrom) qs.set('checkin_from', checkinFrom);
      if (checkoutTo) qs.set('checkout_to', checkoutTo);
      if (statusBooking) qs.set('status_booking', statusBooking);
      if (statusPembayaran) qs.set('status_pembayaran', statusPembayaran);

      const res = await fetch(`/api/admin/bookings/camping?${qs.toString()}`);
      const json = (await res.json()) as ApiResponse<PaginatedResult<CampingBookingDto>>;
      if (!res.ok || !json.success || !json.data) {
        setErrorMsg(json.message || 'Gagal memuat reservasi camping.');
        return;
      }
      setData(json.data);
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, [page, search, checkinFrom, checkoutTo, statusBooking, statusPembayaran]);

  React.useEffect(() => {
    void loadCamping();
  }, [loadCamping]);

  const handleConfirmArrival = async (item: CampingBookingDto) => {
    setActionMsg(null);
    setBusyId(item.camping_booking_id);
    try {
      const res = await fetch('/api/admin/bookings/camping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'confirm_arrival',
          booking_code: item.camping_booking_code,
        }),
      });
      const json = (await res.json()) as ApiResponse<unknown>;
      if (!res.ok || !json.success) {
        setActionMsg({ tone: 'error', text: json.message || 'Konfirmasi kedatangan gagal.' });
        return;
      }
      setActionMsg({
        tone: 'success',
        text: `Kedatangan reservasi camping ${item.camping_booking_code} berhasil dikonfirmasi.`,
      });
      void loadCamping();
    } catch {
      setActionMsg({ tone: 'error', text: 'Gagal mengonfirmasi kedatangan.' });
    } finally {
      setBusyId('');
    }
  };

  const handleCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setActionMsg(null);
    setBusyId(cancelTarget.camping_booking_id);
    try {
      const res = await fetch('/api/admin/bookings/camping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'cancel',
          camping_booking_id: cancelTarget.camping_booking_id,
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
        text: `Reservasi ${cancelTarget.camping_booking_code} berhasil dibatalkan.`,
      });
      setCancelTarget(null);
      setCancelReason('');
      void loadCamping();
    } catch {
      setActionMsg({ tone: 'error', text: 'Gagal membatalkan reservasi.' });
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
            Manajemen Reservasi Lahan Kemah
          </h1>
          <p className="font-body text-body-sm text-text-gray mt-1">
            Kelola reservasi area camping (bawa tenda sendiri), status pembayaran tunai, dan
            konfirmasi kedatangan di lokasi.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadCamping()}>
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Segarkan</span>
        </Button>
      </div>

      {actionMsg && <AlertBanner tone={actionMsg.tone} message={actionMsg.text} />}

      <Card variant="white" className="p-gutter-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-gutter-sm items-end">
          <div className="lg:col-span-2">
            <InputField
              id="cmp-search"
              label="Cari Kode / Nama / WA"
              placeholder="Contoh: CMP-2026 atau nama"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div>
            <label htmlFor="cmp-in" className="block font-label text-label-sm text-deep-navy mb-1">
              Check-in Dari
            </label>
            <input
              id="cmp-in"
              type="date"
              value={checkinFrom}
              onChange={(e) => {
                setCheckinFrom(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </div>
          <div>
            <label htmlFor="cmp-out" className="block font-label text-label-sm text-deep-navy mb-1">
              Check-out Sampai
            </label>
            <input
              id="cmp-out"
              type="date"
              value={checkoutTo}
              onChange={(e) => {
                setCheckoutTo(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </div>
          <div>
            <label htmlFor="cmp-st" className="block font-label text-label-sm text-deep-navy mb-1">
              Status Reservasi
            </label>
            <select
              id="cmp-st"
              value={statusBooking}
              onChange={(e) => {
                setStatusBooking(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
            >
              <option value="">Semua Status</option>
              <option value="MENUNGGU_KEDATANGAN">Menunggu Kedatangan</option>
              <option value="DIKONFIRMASI_TIBA">Tiba di Lokasi</option>
              <option value="KEDALUWARSA">Kedaluwarsa</option>
              <option value="DIBATALKAN">Dibatalkan</option>
            </select>
          </div>
          <div>
            <label htmlFor="cmp-pay" className="block font-label text-label-sm text-deep-navy mb-1">
              Pembayaran
            </label>
            <select
              id="cmp-pay"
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
      {!loading && errorMsg && <ErrorState message={errorMsg} onRetry={() => void loadCamping()} />}
      {!loading && !errorMsg && data && data.items.length === 0 && (
        <EmptyState
          title="Tidak Ada Reservasi Camping"
          description="Belum ada reservasi lahan kemah yang sesuai filter."
        />
      )}

      {!loading && !errorMsg && data && data.items.length > 0 && (
        <Card variant="white" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Pemesan</th>
                  <th className="px-4 py-3">Check-in / Check-out</th>
                  <th className="px-4 py-3">Area x Malam</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {data.items.map((item) => {
                  const canCancel =
                    item.status_booking !== 'DIKONFIRMASI_TIBA' &&
                    item.status_booking !== 'DIBATALKAN' &&
                    (item.status_pembayaran !== 'LUNAS' || isSuperAdmin);

                  return (
                    <tr key={item.camping_booking_id} className="hover:bg-cream/60">
                      <td className="px-4 py-3 font-mono font-medium text-deep-navy">
                        {item.camping_booking_code}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium block">{item.nama_pemesan}</span>
                        <span className="font-mono text-label-sm text-text-gray">
                          {item.nomor_whatsapp}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatWitaDateLabel(item.tanggal_checkin)}
                        <span className="block text-label-sm text-text-gray">
                          s/d {formatWitaDateLabel(item.tanggal_checkout)}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {item.jumlah_area} area x {item.jumlah_malam} malam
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
                            className="min-h-[38px] px-2.5 rounded-lg border border-light-outline-variant text-deep-navy hover:bg-soft-gray inline-flex items-center gap-1 text-label-sm"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                            <span>Detail</span>
                          </button>

                          {item.status_pembayaran === 'BELUM_BAYAR' &&
                            item.status_booking === 'MENUNGGU_KEDATANGAN' && (
                              <Link
                                href={`/admin/transaksi?code=${encodeURIComponent(item.camping_booking_code)}`}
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
                                loading={busyId === item.camping_booking_id}
                                onClick={() => void handleConfirmArrival(item)}
                              >
                                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                <span>Konfirmasi Tiba</span>
                              </Button>
                            )}

                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => {
                                setCancelTarget(item);
                                setCancelReason('');
                              }}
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

      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={`Detail Reservasi ${detailItem?.camping_booking_code || ''}`}
      >
        {detailItem && (
          <dl className="divide-y divide-light-outline-variant/40 text-body-sm">
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Pemesan</dt>
              <dd className="font-semibold">{detailItem.nama_pemesan}</dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Check-in / Check-out</dt>
              <dd>
                {formatWitaDateLabel(detailItem.tanggal_checkin)} s/d{' '}
                {formatWitaDateLabel(detailItem.tanggal_checkout)}
              </dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Rincian Lahan</dt>
              <dd>
                {detailItem.jumlah_area} area x {detailItem.jumlah_malam} malam x{' '}
                {formatRupiah(detailItem.harga_per_area_snapshot)}
              </dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Total Biaya</dt>
              <dd className="font-headline font-bold text-forest-green">
                {formatRupiah(detailItem.total_biaya)}
              </dd>
            </div>
            <div className="py-2 flex justify-between">
              <dt className="text-text-gray">Berlaku Hingga</dt>
              <dd>{formatWitaDateTimeLabel(detailItem.expires_at)}</dd>
            </div>
            {detailItem.catatan && (
              <div className="py-2">
                <dt className="text-text-gray">Catatan</dt>
                <dd className="mt-1">{detailItem.catatan}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={`Batalkan Reservasi ${cancelTarget?.camping_booking_code || ''}`}
      >
        <form onSubmit={handleCancel} className="space-y-gutter-md">
          <TextareaField
            id="cancel-camp-reason"
            label="Alasan Pembatalan"
            required
            placeholder="Jelaskan alasan pembatalan"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>
              Tutup
            </Button>
            <Button
              type="submit"
              variant="danger"
              loading={Boolean(busyId)}
              disabled={cancelReason.trim().length < 3}
            >
              Konfirmasi Pembatalan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
