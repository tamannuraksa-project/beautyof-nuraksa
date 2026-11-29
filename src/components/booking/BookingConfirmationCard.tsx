'use client';

import Link from 'next/link';
import { Banknote, CheckCircle2, Printer, QrCode, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { QrCodeDisplay } from '@/components/booking/QrCodeDisplay';
import { formatRupiah, formatWitaDateLabel, formatWitaDateTimeLabel } from '@/lib/formatting';
import type { CampingBookingDto, TicketBookingDto } from '@/types';

type ConfirmationProps =
  | {
      kind: 'TIKET';
      booking: TicketBookingDto;
      qrPayload: string;
      paymentInstruction: string;
      onReset?: () => void;
    }
  | {
      kind: 'CAMPING';
      booking: CampingBookingDto;
      qrPayload: string;
      paymentInstruction: string;
      tentNotice?: string;
      onReset?: () => void;
    };

export function BookingConfirmationCard(props: ConfirmationProps) {
  const isTicket = props.kind === 'TIKET';
  const bookingCode = isTicket
    ? props.booking.booking_code
    : props.booking.camping_booking_code;

  return (
    <article className="rounded-xl bg-light-surface-container-low shadow-xl border border-light-outline-variant/60 overflow-hidden">
      <div className="bg-forest-green text-on-forest-green p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
        <div className="w-14 h-14 rounded-full bg-golden-yellow text-on-golden-yellow flex items-center justify-center shadow-lg">
          <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
        </div>
        <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-forest-green">
          Pemesanan Berhasil Dicatat
        </h2>
        <p className="font-body text-body-md text-on-forest-green/90 max-w-lg">
          Simpan Kode Booking dan QR Code di bawah ini untuk ditunjukkan kepada petugas loket saat
          tiba di Tahura Nuraksa.
        </p>
      </div>

      <div className="p-gutter-xl flex flex-col gap-gutter-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-center">
          <div className="md:col-span-5">
            <QrCodeDisplay
              value={props.qrPayload}
              bookingCode={bookingCode}
              caption="Identitas Pemesanan Online"
            />
          </div>

          <div className="md:col-span-7 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={props.booking.status_booking} />
              <StatusBadge status={props.booking.status_pembayaran} />
            </div>

            <dl className="divide-y divide-light-outline-variant/40 font-body text-body-sm">
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-text-gray">Jenis Layanan</dt>
                <dd className="font-semibold text-deep-navy">
                  {isTicket ? 'Tiket Masuk Wisata' : 'Reservasi Lahan Kemah'}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-text-gray">Nama Pemesan</dt>
                <dd className="font-semibold text-deep-navy">{props.booking.nama_pemesan}</dd>
              </div>

              {isTicket ? (
                <>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-text-gray">Tanggal Kunjungan</dt>
                    <dd className="font-medium text-deep-navy">
                      {formatWitaDateLabel(props.booking.tanggal_kunjungan)}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-text-gray">Rincian Pengunjung</dt>
                    <dd className="font-medium text-deep-navy text-right tabular-nums">
                      Domestik {props.booking.jumlah_domestik} org (
                      {formatRupiah(props.booking.harga_domestik_snapshot)}), Mancanegara{' '}
                      {props.booking.jumlah_mancanegara} org (
                      {formatRupiah(props.booking.harga_mancanegara_snapshot)})
                    </dd>
                  </div>
                </>
              ) : (
                <>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-text-gray">Periode Camping</dt>
                    <dd className="font-medium text-deep-navy text-right">
                      {formatWitaDateLabel(props.booking.tanggal_checkin)} s/d{' '}
                      {formatWitaDateLabel(props.booking.tanggal_checkout)} (
                      {props.booking.jumlah_malam} malam)
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-text-gray">Lahan Kemah</dt>
                    <dd className="font-medium text-deep-navy tabular-nums">
                      {props.booking.jumlah_area} area x {props.booking.jumlah_malam} malam x{' '}
                      {formatRupiah(props.booking.harga_per_area_snapshot)}
                    </dd>
                  </div>
                </>
              )}

              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-text-gray">Berlaku Hingga</dt>
                <dd className="font-medium text-deep-navy tabular-nums">
                  {formatWitaDateTimeLabel(props.booking.expires_at)}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-2">
                <dt className="font-semibold text-deep-navy">Total Biaya</dt>
                <dd className="font-headline text-title-lg text-forest-green tabular-nums">
                  {formatRupiah(props.booking.total_biaya)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="rounded-xl bg-cream border border-light-outline-variant/60 p-gutter-md flex items-start gap-3">
            <QrCode className="w-5 h-5 text-deep-navy shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-body text-body-sm text-deep-navy">
              Kode booking dan QR Code ini hanya berfungsi sebagai identitas pemesanan, bukan bukti
              pembayaran.
            </p>
          </div>
          <div className="rounded-xl bg-light-primary-container text-light-on-primary-container p-gutter-md flex items-start gap-3">
            <Banknote className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-body text-body-sm">{props.paymentInstruction}</p>
          </div>
        </div>

        {!isTicket && props.tentNotice && (
          <div className="rounded-xl bg-golden-yellow/20 border border-warm-amber/50 p-gutter-md">
            <p className="font-body text-body-sm text-deep-navy font-medium">{props.tentNotice}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-md border-t border-light-outline-variant/40 no-print">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak Bukti Booking</span>
          </Button>
          <Link
            href={`/cek-booking?code=${encodeURIComponent(bookingCode)}`}
            className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-forest-green text-on-forest-green px-gutter-lg py-2.5 font-label text-label-lg hover:bg-dark-forest transition-colors"
          >
            Buka Halaman Cek Booking
          </Link>
          {props.onReset && (
            <Button variant="ghost" onClick={props.onReset}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Pemesanan Baru</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
