import type { Metadata } from 'next';
import Link from 'next/link';
import { Banknote, CheckCircle2, Info, QrCode, Tent, Ticket } from 'lucide-react';
import { PageBanner } from '@/components/public/PageBanner';
import { Card } from '@/components/ui/Card';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';
import { formatRupiah } from '@/lib/formatting';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Informasi Wisata Tahura Nuraksa',
  description: 'Ketentuan kunjungan, tarif tiket, dan informasi camping ground Tahura Nuraksa.',
};

export default async function InformasiPage() {
  const data = await getPublicWebsiteContent();
  const { pricing, content, fasilitas_terverifikasi, capacity_status } = data;

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Informasi Wisata"
        title="Panduan dan Informasi Wisata"
        subtitle="Ketentuan resmi kunjungan, tarif tiket masuk, prosedur reservasi lahan kemah, serta pembayaran tunai di lokasi Tahura Nuraksa."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <Card variant="white" className="p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-center gap-3">
                <Ticket className="w-6 h-6 text-forest-green" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-deep-navy">
                  Informasi Tiket Masuk
                </h2>
              </div>
              <ul className="space-y-gutter-sm font-body text-body-md text-text-gray">
                <li className="flex items-center justify-between border-b border-light-outline-variant/40 pb-2">
                  <span>Pengunjung Domestik (Indonesia)</span>
                  <strong className="font-mono text-forest-green tabular-nums">
                    {formatRupiah(pricing.domestik)} / orang
                  </strong>
                </li>
                <li className="flex items-center justify-between border-b border-light-outline-variant/40 pb-2">
                  <span>Pengunjung Mancanegara (Asing)</span>
                  <strong className="font-mono text-forest-green tabular-nums">
                    {formatRupiah(pricing.mancanegara)} / orang
                  </strong>
                </li>
                <li className="text-body-sm pt-1">
                  Batas kunjungan harian:{' '}
                  {capacity_status.daily_ticket_limit_configured &&
                  capacity_status.kapasitas_kunjungan_harian
                    ? `${capacity_status.kapasitas_kunjungan_harian} orang / hari`
                    : 'Mengikuti konfigurasi pengelola'}
                </li>
              </ul>
              <div className="pt-2">
                <Link
                  href="/pesan-tiket"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-forest-green text-on-forest-green px-gutter-lg py-2.5 font-label text-label-lg hover:bg-dark-forest transition-colors"
                >
                  Buka Pemesanan Tiket
                </Link>
              </div>
            </Card>

            <Card variant="white" className="p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-center gap-3">
                <Tent className="w-6 h-6 text-forest-green" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-deep-navy">
                  Informasi Camping Ground
                </h2>
              </div>
              <p className="font-body text-body-md text-text-gray">
                Tarif reservasi lahan kemah adalah{' '}
                <strong className="text-deep-navy tabular-nums">
                  {formatRupiah(pricing.camping_per_area_malam)} per area per malam
                </strong>
                . {content.kebijakan_camping}
              </p>
              <div className="rounded-lg bg-light-primary-container text-light-on-primary-container p-gutter-md text-body-sm">
                Tidak ada layanan penyewaan tenda. Perhitungan malam menggunakan tanggal check-out
                dikurangi tanggal check-in.
              </div>
              <div className="pt-1">
                <Link
                  href="/reservasi-camping"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-golden-yellow text-on-golden-yellow px-gutter-lg py-2.5 font-label text-label-lg hover:bg-warm-amber transition-colors"
                >
                  Reservasi Lahan Kemah
                </Link>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <Card variant="white" className="p-gutter-xl space-y-gutter-md">
              <div className="flex items-center gap-3">
                <Banknote className="w-6 h-6 text-forest-green" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-deep-navy">
                  Ketentuan Pembayaran dan Kode Booking
                </h2>
              </div>
              <ul className="space-y-gutter-sm font-body text-body-sm text-text-gray">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{content.kebijakan_pemesanan}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{content.kebijakan_pembayaran}</span>
                </li>
                <li className="flex items-start gap-2">
                  <QrCode className="w-4 h-4 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Booking yang baru dibuat berstatus BELUM_BAYAR. Kode booking dan QR Code
                    berfungsi sebagai identitas pemesanan, bukan bukti pembayaran.
                  </span>
                </li>
              </ul>
            </Card>

            <Card variant="white" className="p-gutter-xl space-y-gutter-md">
              <div className="flex items-center gap-3">
                <Info className="w-6 h-6 text-forest-green" aria-hidden="true" />
                <h2 className="font-headline text-title-lg text-deep-navy">
                  Fasilitas Terverifikasi
                </h2>
              </div>
              {fasilitas_terverifikasi.length > 0 ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {fasilitas_terverifikasi.map((f, idx) => (
                    <li
                      key={`${f}-${idx}`}
                      className="rounded-lg bg-cream px-3 py-2 font-body text-body-sm text-deep-navy border border-light-outline-variant/50"
                    >
                      {f}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-body-sm text-text-gray">
                  Daftar fasilitas wisata belum dicantumkan pengelola. Informasi akan tampil di
                  sini setelah diverifikasi melalui pengaturan admin.
                </p>
              )}
              <div className="pt-2">
                <Link href="/kebijakan" className="font-label text-label-lg text-forest-green hover:underline">
                  Lihat Kebijakan dan Ketentuan Lengkap
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
