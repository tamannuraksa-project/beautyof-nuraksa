'use client';

import * as React from 'react';
import { Banknote, Globe2, Info, MapPin, Minus, Plus, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField, TextareaField } from '@/components/ui/FormField';
import { AlertBanner, ErrorState } from '@/components/ui/States';
import { BookingConfirmationCard } from '@/components/booking/BookingConfirmationCard';
import { formatRupiah, formatWitaDateLabel, todayWitaDate } from '@/lib/formatting';
import { ticketBookingSchema } from '@/lib/validation/schemas';
import type { ApiResponse, TicketBookingCreatedResult } from '@/types';

interface TicketBookingClientProps {
  hargaDomestik: number;
  hargaMancanegara: number;
  dailyLimit: number | null;
}

type VisitorCategory = 'DOMESTIK' | 'MANCANEGARA';

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function TicketBookingClient({
  hargaDomestik,
  hargaMancanegara,
  dailyLimit,
}: TicketBookingClientProps) {
  const minDate = React.useMemo(() => todayWitaDate(), []);

  const [tanggalKunjungan, setTanggalKunjungan] = React.useState<string>(minDate);
  const [kategori, setKategori] = React.useState<VisitorCategory>('DOMESTIK');
  const [nama, setNama] = React.useState<string>('');
  const [provinsiAsal, setProvinsiAsal] = React.useState<string>('');
  const [kabupatenKota, setKabupatenKota] = React.useState<string>('');
  const [negaraAsal, setNegaraAsal] = React.useState<string>('');
  const [nomorWhatsapp, setNomorWhatsapp] = React.useState<string>('');
  const [alamat, setAlamat] = React.useState<string>('');
  const [jumlahOrang, setJumlahOrang] = React.useState<number>(1);
  const [catatan, setCatatan] = React.useState<string>('');

  const [idempotencyKey, setIdempotencyKey] = React.useState<string>(() =>
    generateIdempotencyKey()
  );
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [submitError, setSubmitError] = React.useState<string>('');
  const [submitting, setSubmitting] = React.useState<boolean>(false);
  const [createdResult, setCreatedResult] = React.useState<TicketBookingCreatedResult | null>(null);

  const isDomestik = kategori === 'DOMESTIK';
  const jumlahDomestik = isDomestik ? jumlahOrang : 0;
  const jumlahMancanegara = isDomestik ? 0 : jumlahOrang;
  const hargaSatuan = isDomestik ? hargaDomestik : hargaMancanegara;
  const totalBiaya = jumlahOrang * hargaSatuan;

  const handleCategoryChange = (nextCategory: VisitorCategory) => {
    setKategori(nextCategory);
    setFieldErrors({});
    setSubmitError('');
  };

  const handleQuantityInput = (raw: string) => {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed)) {
      setJumlahOrang(1);
      return;
    }
    setJumlahOrang(Math.min(500, Math.max(1, parsed)));
  };

  const buildPayload = () => ({
    tanggal_kunjungan: tanggalKunjungan,
    kategori_pengunjung: kategori,
    jumlah_domestik: jumlahDomestik,
    jumlah_mancanegara: jumlahMancanegara,
    nama,
    provinsi_asal: isDomestik ? provinsiAsal : '',
    kabupaten_kota: isDomestik ? kabupatenKota : '',
    negara_asal: isDomestik ? '' : negaraAsal,
    nomor_whatsapp: nomorWhatsapp,
    alamat,
    catatan,
    idempotency_key: idempotencyKey,
  });

  const validateAll = (): boolean => {
    const parsed = ticketBookingSchema.safeParse(buildPayload());

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      });
      setFieldErrors(nextErrors);
      return false;
    }

    if (tanggalKunjungan < minDate) {
      setFieldErrors({ tanggal_kunjungan: 'Tanggal kunjungan tidak boleh di masa lalu (WITA).' });
      return false;
    }

    setFieldErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateAll()) {
      setSubmitError('Mohon lengkapi seluruh kolom wajib pada Identitas Pengunjung di atas.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/public/bookings/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });

      const json = (await response.json()) as ApiResponse<TicketBookingCreatedResult>;
      if (!response.ok || !json.success || !json.data) {
        setSubmitError(json.message || 'Gagal mencatat pemesanan tiket.');
        return;
      }

      setCreatedResult(json.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitError('Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setCreatedResult(null);
    setKategori('DOMESTIK');
    setNama('');
    setProvinsiAsal('');
    setKabupatenKota('');
    setNegaraAsal('');
    setNomorWhatsapp('');
    setAlamat('');
    setJumlahOrang(1);
    setCatatan('');
    setFieldErrors({});
    setSubmitError('');
    setIdempotencyKey(generateIdempotencyKey());
  };

  if (createdResult) {
    return (
      <BookingConfirmationCard
        kind="TIKET"
        booking={createdResult.booking}
        qrPayload={createdResult.qr_payload}
        paymentInstruction={createdResult.payment_instruction}
        onReset={handleReset}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
      <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-gutter-lg" noValidate>
        {submitError && (
          <ErrorState title="Pemesanan Belum Dapat Diproses" message={submitError} />
        )}

        {/* Bagian 1: Identitas Pengunjung & Kategori */}
        <Card variant="white" className="p-gutter-xl flex flex-col gap-gutter-lg">
          <div>
            <span className="font-label text-label-sm uppercase tracking-wider text-forest-green">
              FORMULIR PEMESANAN TIKET
            </span>
            <h2 className="font-headline text-headline-md text-deep-navy mt-1">
              Identitas Pengunjung
            </h2>
          </div>

          <InputField
            id="ticket-date"
            type="date"
            label="Tanggal Kunjungan (WITA)"
            required
            min={minDate}
            value={tanggalKunjungan}
            onChange={(e) => setTanggalKunjungan(e.target.value)}
            error={fieldErrors.tanggal_kunjungan}
            hint={
              dailyLimit
                ? `Batas kapasitas harian yang dikonfigurasi pengelola: ${dailyLimit} pengunjung.`
                : 'Berlaku 1 hari pada tanggal kunjungan yang dipilih (zona waktu Asia/Makassar).'
            }
          />

          <InputField
            id="ticket-nama"
            label="Nama Lengkap Perwakilan"
            required
            placeholder={isDomestik ? 'Contoh: Ahmad Fauzi' : 'Contoh: John Doe'}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            error={fieldErrors.nama}
          />

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-deep-navy">
              Kategori Pemesanan Tiket <span className="text-error">*</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md" role="radiogroup" aria-label="Kategori pemesanan tiket">
              <button
                type="button"
                role="radio"
                aria-checked={isDomestik}
                onClick={() => handleCategoryChange('DOMESTIK')}
                className={`min-h-[68px] rounded-xl p-gutter-md border text-left flex items-center gap-3 transition-colors ${
                  isDomestik
                    ? 'border-2 border-forest-green bg-light-surface-container-low shadow-sm'
                    : 'border-light-outline-variant bg-cream hover:border-forest-green/50'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    isDomestik ? 'bg-forest-green text-on-forest-green' : 'bg-soft-gray text-deep-navy'
                  }`}
                >
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block font-headline text-title-md text-deep-navy">Domestik</span>
                  <span className="block font-body text-label-sm text-text-gray">
                    {formatRupiah(hargaDomestik)} / orang
                  </span>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={!isDomestik}
                onClick={() => handleCategoryChange('MANCANEGARA')}
                className={`min-h-[68px] rounded-xl p-gutter-md border text-left flex items-center gap-3 transition-colors ${
                  !isDomestik
                    ? 'border-2 border-forest-green bg-light-surface-container-low shadow-sm'
                    : 'border-light-outline-variant bg-cream hover:border-forest-green/50'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    !isDomestik ? 'bg-forest-green text-on-forest-green' : 'bg-soft-gray text-deep-navy'
                  }`}
                >
                  <Globe2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block font-headline text-title-md text-deep-navy">Mancanegara</span>
                  <span className="block font-body text-label-sm text-text-gray">
                    {formatRupiah(hargaMancanegara)} / orang
                  </span>
                </div>
              </button>
            </div>
          </div>

          {isDomestik ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <InputField
                  id="ticket-provinsi"
                  label="Provinsi Asal"
                  required
                  placeholder="Contoh: Nusa Tenggara Barat"
                  value={provinsiAsal}
                  onChange={(e) => setProvinsiAsal(e.target.value)}
                  error={fieldErrors.provinsi_asal}
                />
                <InputField
                  id="ticket-kabupaten"
                  label="Kabupaten / Kota"
                  required
                  placeholder="Contoh: Lombok Barat"
                  value={kabupatenKota}
                  onChange={(e) => setKabupatenKota(e.target.value)}
                  error={fieldErrors.kabupaten_kota}
                />
              </div>

              <InputField
                id="ticket-wa"
                type="tel"
                label="Nomor WhatsApp (Opsional)"
                placeholder="Contoh: 081234567890"
                value={nomorWhatsapp}
                onChange={(e) => setNomorWhatsapp(e.target.value)}
                error={fieldErrors.nomor_whatsapp}
                hint="Opsional. Isi jika ingin dapat mengecek ulang status booking melalui menu Cek Booking."
              />

              <TextareaField
                id="ticket-alamat"
                label="Alamat"
                required
                rows={2}
                placeholder="Contoh: Jl. Raya Pakuan, Kecamatan Narmada"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                error={fieldErrors.alamat}
              />
            </>
          ) : (
            <>
              <InputField
                id="ticket-negara"
                label="Country of Origin / Negara Asal"
                required
                placeholder="Example: Australia, Germany, Japan"
                value={negaraAsal}
                onChange={(e) => setNegaraAsal(e.target.value)}
                error={fieldErrors.negara_asal}
              />

              <InputField
                id="ticket-wa"
                type="tel"
                label="Nomor WhatsApp / HP (Opsional)"
                placeholder="Example: +61412345678"
                value={nomorWhatsapp}
                onChange={(e) => setNomorWhatsapp(e.target.value)}
                error={fieldErrors.nomor_whatsapp}
                hint="Optional. Enter your active WhatsApp or mobile number if available."
              />

              <TextareaField
                id="ticket-alamat"
                label="Alamat"
                required
                rows={2}
                placeholder="Hotel / local stay or home address"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                error={fieldErrors.alamat}
              />
            </>
          )}

          {/* Detail Jumlah Orang */}
          <div className="rounded-xl border border-light-outline-variant/60 bg-cream p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <label htmlFor="ticket-qty" className="font-headline text-title-md text-deep-navy block">
                {isDomestik ? 'Detail Jumlah Orang' : 'Detail Jumlah'} <span className="text-error">*</span>
              </label>
              <p className="font-body text-body-sm text-text-gray">
                Tarif {isDomestik ? 'Domestik' : 'Mancanegara'}: {formatRupiah(hargaSatuan)} / orang
              </p>
              {(fieldErrors.jumlah_domestik || fieldErrors.jumlah_mancanegara) && (
                <p className="font-body text-label-sm text-error mt-1">
                  {fieldErrors.jumlah_domestik || fieldErrors.jumlah_mancanegara}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Kurangi jumlah orang"
                onClick={() => setJumlahOrang((prev) => Math.max(1, prev - 1))}
                className="w-11 h-11 rounded-lg border border-light-outline-variant bg-white flex items-center justify-center text-deep-navy hover:bg-soft-gray"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <input
                id="ticket-qty"
                type="number"
                min={1}
                max={500}
                value={jumlahOrang}
                onChange={(e) => handleQuantityInput(e.target.value)}
                className="w-20 h-11 rounded-lg border border-light-outline-variant bg-white text-center font-headline text-title-md text-deep-navy tabular-nums"
              />
              <button
                type="button"
                aria-label="Tambah jumlah orang"
                onClick={() => setJumlahOrang((prev) => Math.min(500, prev + 1))}
                className="w-11 h-11 rounded-lg border border-light-outline-variant bg-white flex items-center justify-center text-deep-navy hover:bg-soft-gray"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <TextareaField
            id="ticket-catatan"
            label="Catatan Tambahan (Opsional)"
            rows={2}
            placeholder="Contoh: Rombongan wisata edukasi sekolah"
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            error={fieldErrors.catatan}
          />
        </Card>

        {/* Bagian 2: Pembayaran dalam Satu Form yang Sama */}
        <Card variant="white" className="p-gutter-xl flex flex-col gap-gutter-md border-2 border-forest-green/25">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-forest-green shrink-0" aria-hidden="true" />
            <h2 className="font-headline text-title-lg text-deep-navy">
              {isDomestik ? 'Total Pembayaran & Konfirmasi' : 'Total Bayar & Konfirmasi'}
            </h2>
          </div>

          <dl className="divide-y divide-light-outline-variant/50 text-body-sm">
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Kategori Tiket</dt>
              <dd className="font-semibold text-deep-navy">
                {isDomestik ? 'Domestik' : 'Mancanegara'}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">{isDomestik ? 'Detail Jumlah Orang' : 'Detail Jumlah'}</dt>
              <dd className="font-medium text-deep-navy tabular-nums">
                {jumlahOrang} orang x {formatRupiah(hargaSatuan)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Metode Pembayaran</dt>
              <dd className="font-medium text-deep-navy">Tunai di Loket Tahura Nuraksa</dd>
            </div>
            <div className="py-3 flex justify-between items-baseline gap-2">
              <dt className="font-headline text-title-md text-deep-navy">
                {isDomestik ? 'Total Pembayaran' : 'Total Bayar'}
              </dt>
              <dd className="font-display text-headline-md text-forest-green tabular-nums">
                {formatRupiah(totalBiaya)}
              </dd>
            </div>
          </dl>

          <AlertBanner
            tone="info"
            message="Setelah dikirim, Anda langsung mendapatkan Kode Booking dan QR Code. Pembayaran dilakukan secara tunai di loket saat tiba di Tahura Nuraksa."
          />

          {submitError && (
            <ErrorState title="Pemesanan Belum Dapat Diproses" message={submitError} />
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
            <span>Konfirmasi Pemesanan &amp; Buat Kode QR</span>
          </Button>
        </Card>
      </form>

      {/* Right Sticky Summary Card */}
      <aside className="lg:col-span-5 lg:sticky lg:top-28">
        <Card variant="navy" className="p-gutter-xl space-y-gutter-lg border border-golden-yellow/35">
          <div className="flex items-center justify-between border-b border-on-deep-navy/15 pb-gutter-md">
            <h2 className="font-headline text-title-lg text-on-deep-navy">Ringkasan Biaya</h2>
            <span className="rounded-full bg-forest-green text-golden-yellow px-3 py-1 font-label text-label-sm">
              {isDomestik ? 'Domestik' : 'Mancanegara'}
            </span>
          </div>

          <div className="space-y-gutter-sm text-body-sm">
            <div className="flex justify-between text-on-deep-navy/85">
              <span>Tanggal Kunjungan</span>
              <span className="font-medium text-on-deep-navy">
                {formatWitaDateLabel(tanggalKunjungan)}
              </span>
            </div>
            <div className="flex justify-between text-on-deep-navy/85">
              <span>Perwakilan</span>
              <span className="font-medium text-on-deep-navy text-right">
                {nama.trim() || '-'}
              </span>
            </div>
            <div className="flex justify-between text-on-deep-navy/85">
              <span>{isDomestik ? 'Asal Daerah' : 'Negara Asal'}</span>
              <span className="font-medium text-on-deep-navy text-right">
                {isDomestik
                  ? [kabupatenKota.trim(), provinsiAsal.trim()].filter(Boolean).join(', ') || '-'
                  : negaraAsal.trim() || '-'}
              </span>
            </div>
            <div className="flex justify-between text-on-deep-navy/85">
              <span>
                {isDomestik ? 'Domestik' : 'Mancanegara'} ({jumlahOrang} x {formatRupiah(hargaSatuan)})
              </span>
              <span className="font-mono tabular-nums text-on-deep-navy">
                {formatRupiah(totalBiaya)}
              </span>
            </div>
            <div className="flex justify-between text-sage-green pt-2 border-t border-on-deep-navy/15">
              <span>Total Pengunjung</span>
              <span className="font-semibold tabular-nums">{jumlahOrang} orang</span>
            </div>
          </div>

          <div className="rounded-xl bg-dark-forest p-gutter-md border border-on-deep-navy/15 flex items-baseline justify-between">
            <span className="font-label text-label-lg text-sage-green">
              {isDomestik ? 'Total Pembayaran' : 'Total Bayar'}
            </span>
            <span className="font-display text-headline-md text-golden-yellow tabular-nums">
              {formatRupiah(totalBiaya)}
            </span>
          </div>

          <div className="space-y-2 text-body-sm text-on-deep-navy/85">
            <div className="flex items-start gap-2">
              <Banknote className="w-4 h-4 text-golden-yellow shrink-0 mt-0.5" aria-hidden="true" />
              <span>Pembayaran dilakukan tunai langsung di loket Tahura Nuraksa.</span>
            </div>
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-sage-green shrink-0 mt-0.5" aria-hidden="true" />
              <span>Harga diverifikasi ulang dan dikunci di server saat konfirmasi.</span>
            </div>
          </div>
        </Card>
      </aside>
    </div>
  );
}
