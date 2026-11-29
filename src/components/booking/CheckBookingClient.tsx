'use client';

import * as React from 'react';
import { Banknote, Printer, QrCode, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/FormField';
import { StatusBadge } from '@/components/ui/Badge';
import { AlertBanner, EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { QrCodeDisplay } from '@/components/booking/QrCodeDisplay';
import { formatRupiah, formatWitaDateLabel, formatWitaDateTimeLabel } from '@/lib/formatting';
import type { ApiResponse, CampingBookingDto, TicketBookingDto } from '@/types';

type CheckBookingResponseData =
  | { jenis_booking: 'TIKET'; booking: TicketBookingDto }
  | { jenis_booking: 'CAMPING'; booking: CampingBookingDto };

export function CheckBookingClient({ initialCode = '' }: { initialCode?: string }) {
  const [bookingCode, setBookingCode] = React.useState<string>(initialCode);
  const [nomorWhatsapp, setNomorWhatsapp] = React.useState<string>('');
  const [loading, setLoading] = React.useState<boolean>(false);
  const [errorMsg, setErrorMsg] = React.useState<string>('');
  const [result, setResult] = React.useState<CheckBookingResponseData | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!bookingCode.trim() || !nomorWhatsapp.trim()) {
      setErrorMsg('Masukkan kode booking dan nomor WhatsApp verifikasi.');
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('/api/public/check-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_code: bookingCode.trim().toUpperCase(),
          nomor_whatsapp: nomorWhatsapp.trim(),
        }),
      });
      const json = (await response.json()) as ApiResponse<CheckBookingResponseData>;
      if (!response.ok || !json.success || !json.data) {
        setErrorMsg(json.message || 'Data pemesanan tidak ditemukan.');
        return;
      }
      setResult(json.data);
    } catch {
      setErrorMsg('Gagal memeriksa status pemesanan. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <Card variant="white" className="p-gutter-xl no-print">
        <form onSubmit={handleLookup} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
          <div className="md:col-span-5">
            <InputField
              id="cek-booking-code"
              label="Kode Booking"
              required
              placeholder="Contoh: TKT-20261210-001"
              value={bookingCode}
              onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
              className="font-mono"
            />
          </div>
          <div className="md:col-span-5">
            <InputField
              id="cek-booking-wa"
              label="Nomor WhatsApp Pemesan"
              type="tel"
              required
              placeholder="Contoh: 081234567890"
              value={nomorWhatsapp}
              onChange={(e) => setNomorWhatsapp(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" fullWidth loading={loading}>
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Cari</span>
            </Button>
          </div>
        </form>
      </Card>

      {loading && <LoadingSkeleton rows={3} />}

      {!loading && errorMsg && <ErrorState title="Pencarian Gagal" message={errorMsg} />}

      {!loading && !errorMsg && !result && (
        <EmptyState
          title="Masukkan Kode Booking Anda"
          description="Gunakan kode booking dan nomor WhatsApp yang didaftarkan saat pemesanan untuk melihat status booking, status pembayaran, dan QR Code."
        />
      )}

      {!loading && result && (
        <Card variant="white" className="p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant/40 pb-gutter-md">
            <div>
              <span className="font-label text-label-sm uppercase text-forest-green">
                {result.jenis_booking === 'TIKET'
                  ? 'PEMESANAN TIKET MASUK'
                  : 'RESERVASI LAHAN KEMAH'}
              </span>
              <h2 className="font-mono text-title-lg text-deep-navy tabular-nums mt-0.5">
                {result.jenis_booking === 'TIKET'
                  ? result.booking.booking_code
                  : result.booking.camping_booking_code}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={result.booking.status_booking} />
              <StatusBadge status={result.booking.status_pembayaran} />
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-center">
            <div className="md:col-span-5">
              <QrCodeDisplay
                value={
                  result.jenis_booking === 'TIKET'
                    ? result.booking.booking_code
                    : result.booking.camping_booking_code
                }
                bookingCode={
                  result.jenis_booking === 'TIKET'
                    ? result.booking.booking_code
                    : result.booking.camping_booking_code
                }
                caption="Kode QR Identitas Booking"
              />
            </div>

            <div className="md:col-span-7">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-sm">
                <div className="rounded-lg bg-cream p-gutter-md">
                  <dt className="text-text-gray">Nama Pemesan</dt>
                  <dd className="font-headline text-title-md text-deep-navy mt-1">
                    {result.booking.nama_pemesan}
                  </dd>
                </div>
                <div className="rounded-lg bg-cream p-gutter-md">
                  <dt className="text-text-gray">WhatsApp Terverifikasi</dt>
                  <dd className="font-mono text-mono-md text-deep-navy mt-1 tabular-nums">
                    {result.booking.nomor_whatsapp}
                  </dd>
                </div>

                {result.jenis_booking === 'TIKET' ? (
                  <>
                    <div className="rounded-lg bg-cream p-gutter-md">
                      <dt className="text-text-gray">Tanggal Kunjungan</dt>
                      <dd className="font-semibold text-deep-navy mt-1">
                        {formatWitaDateLabel(result.booking.tanggal_kunjungan)}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-cream p-gutter-md">
                      <dt className="text-text-gray">Jumlah Pengunjung</dt>
                      <dd className="font-semibold text-deep-navy mt-1 tabular-nums">
                        {result.booking.total_pengunjung} orang (Domestik{' '}
                        {result.booking.jumlah_domestik}, Mancanegara{' '}
                        {result.booking.jumlah_mancanegara})
                      </dd>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-lg bg-cream p-gutter-md">
                      <dt className="text-text-gray">Tanggal Camping</dt>
                      <dd className="font-semibold text-deep-navy mt-1">
                        {formatWitaDateLabel(result.booking.tanggal_checkin)} s/d{' '}
                        {formatWitaDateLabel(result.booking.tanggal_checkout)}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-cream p-gutter-md">
                      <dt className="text-text-gray">Lahan Kemah</dt>
                      <dd className="font-semibold text-deep-navy mt-1 tabular-nums">
                        {result.booking.jumlah_area} area ({result.booking.jumlah_malam} malam)
                      </dd>
                    </div>
                  </>
                )}

                <div className="rounded-lg bg-cream p-gutter-md">
                  <dt className="text-text-gray">Total Biaya</dt>
                  <dd className="font-headline text-title-md text-forest-green mt-1 tabular-nums">
                    {formatRupiah(result.booking.total_biaya)}
                  </dd>
                </div>
                <div className="rounded-lg bg-cream p-gutter-md">
                  <dt className="text-text-gray">Berlaku Hingga</dt>
                  <dd className="font-medium text-deep-navy mt-1 tabular-nums">
                    {formatWitaDateTimeLabel(result.booking.expires_at)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <AlertBanner
              tone="info"
              message="Kode booking dan QR Code adalah identitas pemesanan, bukan bukti pembayaran lunas."
            />
            <div className="rounded-xl bg-cream border border-light-outline-variant/60 p-gutter-md flex items-start gap-3">
              <Banknote className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm text-deep-navy">
                {result.booking.status_pembayaran === 'LUNAS'
                  ? 'Pembayaran tunai telah diterima oleh petugas di lokasi.'
                  : 'Silakan selesaikan pembayaran tunai langsung kepada petugas saat tiba di lokasi.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-outline-variant/40 pt-gutter-md no-print">
            <div className="flex items-center gap-2 text-body-sm text-text-gray">
              <QrCode className="w-4 h-4 text-forest-green" aria-hidden="true" />
              <span>Tunjukkan halaman ini atau QR Code saat tiba di loket.</span>
            </div>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Cetak Detail Booking</span>
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
