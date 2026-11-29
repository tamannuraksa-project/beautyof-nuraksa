'use client';

import * as React from 'react';
import Link from 'next/link';
import { Banknote, Camera, CameraOff, CheckCircle2, QrCode, Search, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { InputField } from '@/components/ui/FormField';
import { AlertBanner, EmptyState, ErrorState } from '@/components/ui/States';
import { formatRupiah, formatWitaDateLabel } from '@/lib/formatting';
import type { ApiResponse, CampingBookingDto, TicketBookingDto } from '@/types';

type LookupResult =
  | { jenis_booking: 'TIKET'; booking: TicketBookingDto }
  | { jenis_booking: 'CAMPING'; booking: CampingBookingDto };

export function QrScannerClient() {
  const [manualInput, setManualInput] = React.useState('');
  const [scanning, setScanning] = React.useState(false);
  const [cameraError, setCameraError] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [lookupError, setLookupError] = React.useState('');
  const [result, setResult] = React.useState<LookupResult | null>(null);
  const [rawQrScanned, setRawQrScanned] = React.useState('');
  const [actionFeedback, setActionFeedback] = React.useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [processingAction, setProcessingAction] = React.useState(false);

  const scannerRef = React.useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);

  const stopCamera = React.useCallback(async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // abaikan jika kamera sudah berhenti
      }
      scannerRef.current = null;
    }
    setScanning(false);
  }, []);

  React.useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, [stopCamera]);

  const performLookup = React.useCallback(async (codeOrQr: string) => {
    const trimmed = codeOrQr.trim();
    if (!trimmed) return;
    setLoading(true);
    setLookupError('');
    setActionFeedback(null);
    setRawQrScanned(trimmed);

    try {
      const res = await fetch('/api/admin/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code_or_qr: trimmed }),
      });
      const json = (await res.json()) as ApiResponse<LookupResult>;
      if (!res.ok || !json.success || !json.data) {
        setLookupError(json.message || 'Booking tidak ditemukan.');
        setResult(null);
        return;
      }
      setResult(json.data);
    } catch {
      setLookupError('Gagal memverifikasi kode booking.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const startCamera = async () => {
    setCameraError('');
    setScanning(true);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const instance = new Html5Qrcode('tnx-qr-reader-region');
      scannerRef.current = instance;
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 230, height: 230 } },
        (decodedText) => {
          void stopCamera();
          setManualInput(decodedText);
          void performLookup(decodedText);
        },
        () => {
          // frame scan miss normal diabaikan
        }
      );
    } catch {
      setCameraError(
        'Kamera tidak dapat diakses. Pastikan izin kamera aktif dan menggunakan HTTPS, atau masukkan kode booking secara manual.'
      );
      setScanning(false);
    }
  };

  const handleCheckInOrConfirm = async () => {
    if (!result) return;
    setProcessingAction(true);
    setActionFeedback(null);

    const qrParts = rawQrScanned.startsWith('TNX1:') ? rawQrScanned.split(':') : [];
    const qrToken = qrParts.length === 4 ? qrParts[3] : '';

    try {
      if (result.jenis_booking === 'TIKET') {
        const res = await fetch('/api/admin/bookings/ticket', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'checkin',
            booking_code: result.booking.booking_code,
            qr_token: qrToken,
          }),
        });
        const json = (await res.json()) as ApiResponse<unknown>;
        if (!res.ok || !json.success) {
          setActionFeedback({ tone: 'error', text: json.message || 'Check-in gagal.' });
          return;
        }
        setActionFeedback({
          tone: 'success',
          text: `Check-in tiket ${result.booking.booking_code} berhasil dicatat.`,
        });
        void performLookup(rawQrScanned);
      } else {
        const res = await fetch('/api/admin/bookings/camping', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'confirm_arrival',
            booking_code: result.booking.camping_booking_code,
            qr_token: qrToken,
          }),
        });
        const json = (await res.json()) as ApiResponse<unknown>;
        if (!res.ok || !json.success) {
          setActionFeedback({ tone: 'error', text: json.message || 'Konfirmasi gagal.' });
          return;
        }
        setActionFeedback({
          tone: 'success',
          text: `Kedatangan camping ${result.booking.camping_booking_code} berhasil dikonfirmasi.`,
        });
        void performLookup(rawQrScanned);
      }
    } catch {
      setActionFeedback({ tone: 'error', text: 'Gagal menghubungi server.' });
    } finally {
      setProcessingAction(false);
    }
  };

  const bookingCode =
    result?.jenis_booking === 'TIKET'
      ? result.booking.booking_code
      : result?.booking.camping_booking_code || '';

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
          Pemindaian QR Code dan Verifikasi Check-in
        </h1>
        <p className="font-body text-body-sm text-text-gray mt-1">
          QR Code adalah identitas pemesanan. Pastikan status pembayaran adalah LUNAS sebelum
          melakukan check-in.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <Card variant="white" className="lg:col-span-6 p-gutter-xl space-y-gutter-lg">
          <div className="rounded-xl bg-deep-navy text-on-deep-navy p-gutter-md min-h-[260px] flex flex-col items-center justify-center border-2 border-golden-yellow/40 overflow-hidden">
            <div id="tnx-qr-reader-region" className="w-full max-w-xs" />
            {!scanning && (
              <div className="flex flex-col items-center gap-2 text-center py-6">
                <QrCode className="w-14 h-14 text-golden-yellow" aria-hidden="true" />
                <p className="font-label text-label-sm text-sage-green">
                  Kamera pemindai belum aktif
                </p>
              </div>
            )}
          </div>

          {cameraError && <AlertBanner tone="warning" message={cameraError} />}

          <div className="flex gap-2">
            {!scanning ? (
              <Button variant="primary" fullWidth onClick={() => void startCamera()}>
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Aktifkan Kamera Scanner</span>
              </Button>
            ) : (
              <Button variant="danger" fullWidth onClick={() => void stopCamera()}>
                <CameraOff className="w-4 h-4" aria-hidden="true" />
                <span>Hentikan Kamera</span>
              </Button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void performLookup(manualInput);
            }}
            className="border-t border-light-outline-variant/40 pt-gutter-md flex flex-col sm:flex-row gap-2 items-end"
          >
            <div className="flex-1 w-full">
              <InputField
                id="scan-manual-code"
                label="Atau Masukkan Kode Booking / Payload QR"
                placeholder="Contoh: TKT-20261210-001"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="font-mono"
              />
            </div>
            <Button type="submit" variant="secondary" loading={loading}>
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Verifikasi</span>
            </Button>
          </form>
        </Card>

        <Card variant="white" className="lg:col-span-6 p-gutter-xl space-y-gutter-lg">
          {lookupError && <ErrorState title="Verifikasi Gagal" message={lookupError} />}
          {actionFeedback && <AlertBanner tone={actionFeedback.tone} message={actionFeedback.text} />}

          {!result && !lookupError && (
            <EmptyState
              title="Belum Ada Booking Dipindai"
              description="Pindai QR Code pengunjung atau masukkan kode booking secara manual untuk memeriksa status pembayaran dan memproses check-in."
            />
          )}

          {result && (
            <>
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/40 pb-gutter-md">
                <div>
                  <span className="font-label text-label-sm text-forest-green uppercase">
                    {result.jenis_booking === 'TIKET' ? 'TIKET MASUK' : 'RESERVASI CAMPING'}
                  </span>
                  <h2 className="font-mono text-title-lg text-deep-navy mt-0.5">{bookingCode}</h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={result.booking.status_pembayaran} />
                  <StatusBadge status={result.booking.status_booking} />
                </div>
              </header>

              {result.booking.qr_verified === false && (
                <AlertBanner
                  tone="error"
                  message="PERINGATAN: Token QR Code tidak cocok dengan hash database. Tolak check-in dan periksa manual."
                />
              )}

              <dl className="divide-y divide-light-outline-variant/40 text-body-sm">
                <div className="py-2.5 flex justify-between">
                  <dt className="text-text-gray">Pemesan</dt>
                  <dd className="font-semibold text-deep-navy">{result.booking.nama_pemesan}</dd>
                </div>
                {result.jenis_booking === 'TIKET' ? (
                  <>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-text-gray">Tanggal Kunjungan</dt>
                      <dd>{formatWitaDateLabel(result.booking.tanggal_kunjungan)}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-text-gray">Jumlah Pengunjung</dt>
                      <dd className="tabular-nums">
                        {result.booking.total_pengunjung} org (Domestik{' '}
                        {result.booking.jumlah_domestik}, Asing {result.booking.jumlah_mancanegara})
                      </dd>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-text-gray">Periode Camping</dt>
                      <dd>
                        {formatWitaDateLabel(result.booking.tanggal_checkin)} s/d{' '}
                        {formatWitaDateLabel(result.booking.tanggal_checkout)}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-text-gray">Lahan Kemah</dt>
                      <dd className="tabular-nums">
                        {result.booking.jumlah_area} area ({result.booking.jumlah_malam} malam)
                      </dd>
                    </div>
                  </>
                )}
                <div className="py-2.5 flex justify-between">
                  <dt className="text-text-gray">Total Tagihan</dt>
                  <dd className="font-headline text-title-md text-forest-green tabular-nums">
                    {formatRupiah(result.booking.total_biaya)}
                  </dd>
                </div>
              </dl>

              {result.booking.status_pembayaran === 'BELUM_BAYAR' && (
                <div className="rounded-xl bg-golden-yellow/20 border border-warm-amber/60 p-gutter-md flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-deep-navy shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-body-sm text-deep-navy">
                    Booking belum dibayar (BELUM_BAYAR). Terima pembayaran tunai terlebih dahulu
                    sebelum melakukan check-in.
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-gutter-sm pt-2">
                {result.booking.status_pembayaran === 'BELUM_BAYAR' &&
                  result.booking.status_booking === 'MENUNGGU_KEDATANGAN' && (
                    <Link
                      href={`/admin/transaksi?code=${encodeURIComponent(bookingCode)}`}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-golden-yellow text-on-golden-yellow px-4 py-2.5 font-label text-label-lg hover:bg-warm-amber"
                    >
                      <Banknote className="w-4 h-4" aria-hidden="true" />
                      <span>Proses Bayar Tunai</span>
                    </Link>
                  )}

                <Button
                  variant="secondary"
                  fullWidth
                  loading={processingAction}
                  disabled={
                    result.booking.qr_verified === false ||
                    result.booking.status_pembayaran !== 'LUNAS' ||
                    result.booking.status_booking !== 'MENUNGGU_KEDATANGAN'
                  }
                  onClick={() => void handleCheckInOrConfirm()}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {result.jenis_booking === 'TIKET'
                      ? 'Konfirmasi Check-in'
                      : 'Konfirmasi Kedatangan'}
                  </span>
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
