'use client';

import * as React from 'react';
import {
  AlertTriangle,
  Banknote,
  CalendarDays,
  CheckCircle2,
  Minus,
  Plus,
  RefreshCw,
  Tent,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField, TextareaField } from '@/components/ui/FormField';
import { AlertBanner, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { BookingConfirmationCard } from '@/components/booking/BookingConfirmationCard';
import {
  addDaysToDateString,
  calculateNightsCount,
  formatRupiah,
  formatWitaDateLabel,
  todayWitaDate,
} from '@/lib/formatting';
import { campingBookingSchema } from '@/lib/validation/schemas';
import type {
  ApiResponse,
  CampingAvailabilityResult,
  CampingBookingCreatedResult,
  CampingCalendarDay,
} from '@/types';

interface CampingReservationClientProps {
  hargaPerAreaMalam: number;
  campingConfigured: boolean;
  kapasitasDefault: number | null;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CampingReservationClient({
  hargaPerAreaMalam,
  campingConfigured,
  kapasitasDefault,
}: CampingReservationClientProps) {
  const minCheckin = React.useMemo(() => todayWitaDate(), []);
  const defaultCheckout = React.useMemo(() => addDaysToDateString(minCheckin, 1), [minCheckin]);

  const [checkinDate, setCheckinDate] = React.useState<string>(minCheckin);
  const [checkoutDate, setCheckoutDate] = React.useState<string>(defaultCheckout);
  const [jumlahArea, setJumlahArea] = React.useState<number>(1);
  const [nama, setNama] = React.useState<string>('');
  const [nomorWhatsapp, setNomorWhatsapp] = React.useState<string>('');
  const [email, setEmail] = React.useState<string>('');
  const [catatan, setCatatan] = React.useState<string>('');

  const [idempotencyKey, setIdempotencyKey] = React.useState<string>(() =>
    generateIdempotencyKey()
  );
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [submitError, setSubmitError] = React.useState<string>('');
  const [submitting, setSubmitting] = React.useState<boolean>(false);

  const [checkingAvail, setCheckingAvail] = React.useState<boolean>(false);
  const [availability, setAvailability] = React.useState<CampingAvailabilityResult | null>(null);
  const [availError, setAvailError] = React.useState<string>('');

  const [calendarDays, setCalendarDays] = React.useState<CampingCalendarDay[]>([]);
  const [loadingCal, setLoadingCal] = React.useState<boolean>(false);

  const [createdResult, setCreatedResult] = React.useState<CampingBookingCreatedResult | null>(
    null
  );

  const jumlahMalam = calculateNightsCount(checkinDate, checkoutDate);
  const totalBiaya = jumlahArea * jumlahMalam * hargaPerAreaMalam;

  const loadCalendar = React.useCallback(async () => {
    if (!campingConfigured) return;
    setLoadingCal(true);
    try {
      const res = await fetch(
        `/api/public/camping-calendar?start_date=${encodeURIComponent(minCheckin)}&days=14`
      );
      const json = (await res.json()) as ApiResponse<{ days: CampingCalendarDay[] }>;
      if (res.ok && json.success && json.data?.days) {
        setCalendarDays(json.data.days);
      }
    } catch {
      // Kalender bersifat informasional; pengecekan utama melalui checkCampingAvailability
    } finally {
      setLoadingCal(false);
    }
  }, [campingConfigured, minCheckin]);

  const checkAvailability = React.useCallback(async () => {
    if (!campingConfigured) return;
    if (!checkinDate || !checkoutDate || checkoutDate <= checkinDate || jumlahArea < 1) {
      setAvailability(null);
      return;
    }

    setCheckingAvail(true);
    setAvailError('');
    try {
      const res = await fetch('/api/public/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tanggal_checkin: checkinDate,
          tanggal_checkout: checkoutDate,
          jumlah_area: jumlahArea,
        }),
      });
      const json = (await res.json()) as ApiResponse<CampingAvailabilityResult>;
      if (!res.ok || !json.success || !json.data) {
        setAvailError(json.message || 'Gagal memeriksa ketersediaan lahan.');
        setAvailability(null);
        return;
      }
      setAvailability(json.data);
    } catch {
      setAvailError('Tidak dapat terhubung ke server untuk memeriksa kapasitas.');
      setAvailability(null);
    } finally {
      setCheckingAvail(false);
    }
  }, [campingConfigured, checkinDate, checkoutDate, jumlahArea]);

  React.useEffect(() => {
    void loadCalendar();
  }, [loadCalendar]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void checkAvailability();
    }, 300);
    return () => clearTimeout(timer);
  }, [checkAvailability]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!campingConfigured) {
      setSubmitError(
        'Reservasi lahan kemah sementara belum tersedia karena kapasitas lahan belum dikonfigurasi pengelola.'
      );
      return;
    }

    const parsed = campingBookingSchema.safeParse({
      tanggal_checkin: checkinDate,
      tanggal_checkout: checkoutDate,
      jumlah_area: jumlahArea,
      nama,
      nomor_whatsapp: nomorWhatsapp,
      email,
      catatan,
      idempotency_key: idempotencyKey,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const k = String(issue.path[0] || 'form');
        if (!nextErrors[k]) nextErrors[k] = issue.message;
      });
      setFieldErrors(nextErrors);
      return;
    }

    if (checkinDate < minCheckin) {
      setFieldErrors({ tanggal_checkin: 'Tanggal check-in minimal hari ini (WITA).' });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/bookings/camping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tanggal_checkin: checkinDate,
          tanggal_checkout: checkoutDate,
          jumlah_area: jumlahArea,
          nama,
          nomor_whatsapp: nomorWhatsapp,
          email,
          catatan,
          idempotency_key: idempotencyKey,
        }),
      });
      const json = (await res.json()) as ApiResponse<CampingBookingCreatedResult>;
      if (!res.ok || !json.success || !json.data) {
        setSubmitError(json.message || 'Gagal mencatat reservasi lahan kemah.');
        return;
      }
      setCreatedResult(json.data);
    } catch {
      setSubmitError('Gagal mengirim reservasi. Periksa koneksi internet Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setCreatedResult(null);
    setNama('');
    setNomorWhatsapp('');
    setEmail('');
    setCatatan('');
    setFieldErrors({});
    setSubmitError('');
    setIdempotencyKey(generateIdempotencyKey());
    void checkAvailability();
    void loadCalendar();
  };

  if (createdResult) {
    return (
      <BookingConfirmationCard
        kind="CAMPING"
        booking={createdResult.booking}
        qrPayload={createdResult.qr_payload}
        paymentInstruction={createdResult.payment_instruction}
        tentNotice={createdResult.tent_notice}
        onReset={handleReset}
      />
    );
  }

  const isSubmitDisabled =
    !campingConfigured ||
    submitting ||
    jumlahMalam < 1 ||
    (availability !== null && (!availability.configured || !availability.available));

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Status Konfigurasi Kapasitas */}
      {!campingConfigured ? (
        <div
          role="alert"
          className="rounded-xl bg-golden-yellow/25 border border-warm-amber/60 p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-deep-navy shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-headline text-title-md text-deep-navy">
                Reservasi Lahan Kemah Sementara Belum Tersedia
              </p>
              <p className="font-body text-body-sm text-deep-navy/85 mt-0.5">
                Kapasitas area camping belum dikonfigurasi oleh Super Admin di pengaturan sistem.
                Sistem tidak mengasumsikan kapasitas tidak terbatas.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-deep-navy text-golden-yellow px-3 py-1 font-label text-label-sm w-fit shrink-0">
            Kapasitas Belum Diatur
          </span>
        </div>
      ) : (
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-forest-green shrink-0" aria-hidden="true" />
            <p className="font-body text-body-sm text-deep-navy">
              Kapasitas dasar area camping aktif:{' '}
              <strong className="tabular-nums">{kapasitasDefault} area / malam</strong>. Interval
              dihitung check-in inklusif dan check-out eksklusif.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => void checkAvailability()}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Segarkan Ketersediaan</span>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Form Reservasi */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-gutter-lg" noValidate>
          <Card variant="white" className="p-gutter-xl flex flex-col gap-gutter-lg">
            {/* Mandatory Bring-Your-Own-Tent Notice */}
            <div className="rounded-xl bg-light-primary-container text-light-on-primary-container p-gutter-md flex items-start gap-3">
              <Tent className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm">
                Reservasi ini merupakan pemesanan lahan camping. Pengunjung wajib membawa tenda dan
                perlengkapan camping sendiri. Tidak tersedia penyewaan tenda.
              </p>
            </div>

            {submitError && (
              <ErrorState title="Reservasi Belum Dapat Diproses" message={submitError} />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <InputField
                id="camping-checkin"
                label="Tanggal Check-in (WITA)"
                type="date"
                min={minCheckin}
                required
                disabled={!campingConfigured}
                value={checkinDate}
                onChange={(e) => {
                  const nextIn = e.target.value;
                  setCheckinDate(nextIn);
                  if (checkoutDate <= nextIn) {
                    setCheckoutDate(addDaysToDateString(nextIn, 1));
                  }
                }}
                error={fieldErrors.tanggal_checkin}
              />

              <InputField
                id="camping-checkout"
                label="Tanggal Check-out (WITA)"
                type="date"
                min={addDaysToDateString(checkinDate || minCheckin, 1)}
                required
                disabled={!campingConfigured}
                value={checkoutDate}
                onChange={(e) => setCheckoutDate(e.target.value)}
                error={
                  fieldErrors.tanggal_checkout ||
                  (checkoutDate && checkinDate && checkoutDate <= checkinDate
                    ? 'Tanggal check-out harus lebih besar daripada tanggal check-in.'
                    : undefined)
                }
              />
            </div>

            {/* Stepper Jumlah Area */}
            <div className="rounded-xl bg-cream p-gutter-lg border border-light-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-title-md text-deep-navy">Jumlah Area Kemah</h2>
                <p className="font-body text-body-sm text-text-gray tabular-nums">
                  {formatRupiah(hargaPerAreaMalam)} / area / malam
                </p>
              </div>
              <div className="flex items-center gap-gutter-md">
                <button
                  type="button"
                  disabled={!campingConfigured || jumlahArea <= 1}
                  aria-label="Kurangi jumlah area kemah"
                  onClick={() => setJumlahArea((v) => Math.max(1, v - 1))}
                  className="w-11 h-11 rounded-full border border-forest-green text-forest-green flex items-center justify-center hover:bg-forest-green hover:text-on-forest-green transition-colors disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <input
                  id="camping-jumlah-area"
                  aria-label="Jumlah area kemah"
                  type="number"
                  min={1}
                  max={100}
                  disabled={!campingConfigured}
                  value={jumlahArea}
                  onChange={(e) =>
                    setJumlahArea(Math.max(1, Math.min(100, Number(e.target.value) || 1)))
                  }
                  className="w-16 min-h-[44px] text-center rounded-lg border border-light-outline-variant bg-white font-headline text-title-md text-deep-navy tabular-nums"
                />
                <button
                  type="button"
                  disabled={!campingConfigured}
                  aria-label="Tambah jumlah area kemah"
                  onClick={() => setJumlahArea((v) => Math.min(100, v + 1))}
                  className="w-11 h-11 rounded-full bg-forest-green text-on-forest-green flex items-center justify-center hover:bg-dark-forest transition-colors disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Live Availability Status */}
            {campingConfigured && (
              <div>
                {checkingAvail ? (
                  <LoadingSkeleton rows={1} />
                ) : availError ? (
                  <AlertBanner tone="error" message={availError} />
                ) : availability ? (
                  <AlertBanner
                    tone={availability.available ? 'success' : 'error'}
                    message={availability.message}
                  />
                ) : null}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <InputField
                id="camping-nama"
                label="Nama Lengkap Pemesan"
                required
                disabled={!campingConfigured}
                placeholder="Nama sesuai identitas"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                error={fieldErrors.nama}
              />
              <InputField
                id="camping-wa"
                label="Nomor WhatsApp"
                type="tel"
                required
                disabled={!campingConfigured}
                placeholder="081234567890"
                value={nomorWhatsapp}
                onChange={(e) => setNomorWhatsapp(e.target.value)}
                error={fieldErrors.nomor_whatsapp}
              />
            </div>

            <InputField
              id="camping-email"
              label="Email (Opsional)"
              type="email"
              disabled={!campingConfigured}
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
            />

            <TextareaField
              id="camping-catatan"
              label="Catatan (Opsional)"
              disabled={!campingConfigured}
              placeholder="Tambahkan catatan reservasi bila diperlukan"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              error={fieldErrors.catatan}
            />
          </Card>

          {/* Mini Kalender Ketersediaan 14 Hari */}
          {campingConfigured && (
            <Card variant="white" className="p-gutter-xl space-y-gutter-md">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-forest-green" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-deep-navy">
                  Kalender Ketersediaan Area (14 Hari ke Depan)
                </h2>
              </div>
              {loadingCal ? (
                <LoadingSkeleton rows={2} />
              ) : calendarDays.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-gutter-sm">
                  {calendarDays.map((day) => (
                    <div
                      key={day.tanggal}
                      className={`rounded-lg p-2.5 border text-center ${
                        day.ditutup
                          ? 'bg-red-50 border-error/30 text-error'
                          : day.tersedia > 0
                            ? 'bg-cream border-light-outline-variant/60 text-deep-navy'
                            : 'bg-soft-gray border-light-outline-variant text-text-gray'
                      }`}
                    >
                      <p className="font-mono text-label-sm">{day.tanggal.slice(5)}</p>
                      <p className="font-headline text-label-lg mt-1 tabular-nums">
                        {day.ditutup ? 'Tutup' : `${day.tersedia} sisa`}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="font-body text-body-sm text-text-gray">
                  Data kalender ketersediaan akan muncul setelah backend Apps Script terhubung.
                </p>
              )}
            </Card>
          )}
        </form>

        {/* Sticky Summary Card */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28">
          <Card
            variant="navy"
            className="p-gutter-xl shadow-2xl border border-golden-yellow/35 flex flex-col gap-gutter-lg"
          >
            <header className="flex items-center justify-between gap-2 border-b border-on-deep-navy/15 pb-gutter-md">
              <div>
                <span className="font-label text-label-sm uppercase tracking-wider text-golden-yellow">
                  RINGKASAN RESERVASI
                </span>
                <h2 className="font-headline text-title-lg text-on-deep-navy mt-1">
                  Lahan Kemah
                </h2>
              </div>
              <Tent className="w-7 h-7 text-golden-yellow shrink-0" aria-hidden="true" />
            </header>

            <div className="flex flex-col gap-gutter-sm font-body text-body-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sage-green">Check-in</span>
                <span className="text-on-deep-navy font-medium">
                  {formatWitaDateLabel(checkinDate)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sage-green">Check-out</span>
                <span className="text-on-deep-navy font-medium">
                  {formatWitaDateLabel(checkoutDate)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sage-green">Jumlah Malam</span>
                <span className="text-on-deep-navy font-medium tabular-nums">
                  {jumlahMalam} malam
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sage-green">Jumlah Area</span>
                <span className="text-on-deep-navy font-medium tabular-nums">
                  {jumlahArea} area
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sage-green">Tarif / area / malam</span>
                <span className="text-on-deep-navy font-medium tabular-nums">
                  {formatRupiah(hargaPerAreaMalam)}
                </span>
              </div>
              <div className="pt-2 border-t border-on-deep-navy/15 text-sage-green font-mono text-label-sm">
                {jumlahArea} area x {jumlahMalam} malam x {formatRupiah(hargaPerAreaMalam)} ={' '}
                {formatRupiah(totalBiaya)}
              </div>
            </div>

            <div className="border-t border-on-deep-navy/15 pt-gutter-md flex items-baseline justify-between gap-2">
              <span className="font-label text-label-lg text-sage-green">Total Biaya</span>
              <span className="font-display text-headline-md text-golden-yellow tabular-nums">
                {formatRupiah(totalBiaya)}
              </span>
            </div>

            <div className="rounded-lg bg-dark-forest border border-sage-green/25 p-gutter-md flex items-start gap-3">
              <Banknote className="w-5 h-5 text-golden-yellow shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm text-on-dark-forest/90">
                Pembayaran dilakukan secara tunai langsung di lokasi Tahura Nuraksa.
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              disabled={isSubmitDisabled}
              onClick={(e) => {
                void handleSubmit(e as unknown as React.FormEvent);
              }}
            >
              {campingConfigured ? 'Konfirmasi Reservasi Lahan' : 'Reservasi Belum Tersedia'}
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
