import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, Banknote, CalendarCheck, CheckCircle2, Info, Tent } from 'lucide-react';
import { PageBanner } from '@/components/public/PageBanner';
import { Card } from '@/components/ui/Card';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';
import { formatRupiah } from '@/lib/formatting';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Camping Ground Tahura Nuraksa',
  description:
    'Informasi reservasi lahan camping Tahura Nuraksa. Pengunjung membawa tenda sendiri, tarif Rp10.000 per area per malam, bayar tunai di lokasi.',
};

export default async function CampingGroundPage() {
  const data = await getPublicWebsiteContent();
  const { pricing, capacity_status } = data;
  const tarif = pricing.camping_per_area_malam;

  return (
    <main className="flex-1">
      <PageBanner
        tone="forest"
        breadcrumbLabel="Camping Ground"
        title="Area Lahan Kemah Tahura Nuraksa"
        subtitle="Fasilitas lahan terbuka untuk mendirikan tenda mandiri di kawasan wisata alam Lombok Barat."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-gutter-xl">
          {!capacity_status.camping_configured && (
            <div className="rounded-xl bg-golden-yellow/20 border border-warm-amber/50 p-gutter-lg flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-deep-navy shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-headline text-title-md text-deep-navy">
                  Kapasitas Lahan Kemah Belum Dikonfigurasi Pengelola
                </p>
                <p className="font-body text-body-sm text-deep-navy/85 mt-1">
                  Reservasi lahan kemah sementara belum tersedia hingga pengelola menetapkan jumlah
                  area camping resmi di sistem.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <Card variant="white" className="p-gutter-xl space-y-gutter-md">
                <div className="flex items-center gap-3">
                  <Tent className="w-6 h-6 text-forest-green" aria-hidden="true" />
                  <h2 className="font-headline text-headline-lg-mobile text-deep-navy">
                    Ketentuan Lahan Camping
                  </h2>
                </div>

                <div className="rounded-xl bg-light-primary-container text-light-on-primary-container p-gutter-md flex items-start gap-3">
                  <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-body-sm">
                    Tahura Nuraksa hanya menyediakan lahan atau area untuk mendirikan tenda sendiri.
                    Tidak tersedia layanan penyewaan tenda.
                  </p>
                </div>

                <ul className="space-y-gutter-sm font-body text-body-md text-text-gray">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Pengunjung wajib membawa tenda dan perlengkapan camping masing-masing.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CalendarCheck className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Reservasi dilakukan secara online berdasarkan tanggal check-in dan check-out
                      (jumlah malam = check-out dikurangi check-in).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Banknote className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Pembayaran dilakukan secara tunai langsung di lokasi kepada petugas saat tiba.
                    </span>
                  </li>
                </ul>
              </Card>

              <Card variant="white" className="p-gutter-xl space-y-gutter-md">
                <h2 className="font-headline text-title-lg text-deep-navy">
                  Contoh Perhitungan Tarif Lahan
                </h2>
                <p className="font-body text-body-sm text-text-gray">
                  Rumus: Total biaya camping = Jumlah area kemah x Jumlah malam x{' '}
                  {formatRupiah(tarif)}.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm font-mono text-body-sm">
                  <div className="rounded-lg bg-cream p-3 border border-light-outline-variant/50">
                    1 area x 1 malam = {formatRupiah(tarif)}
                  </div>
                  <div className="rounded-lg bg-cream p-3 border border-light-outline-variant/50">
                    1 area x 2 malam = {formatRupiah(tarif * 2)}
                  </div>
                  <div className="rounded-lg bg-cream p-3 border border-light-outline-variant/50">
                    2 area x 2 malam = {formatRupiah(tarif * 4)}
                  </div>
                  <div className="rounded-lg bg-cream p-3 border border-light-outline-variant/50">
                    3 area x 3 malam = {formatRupiah(tarif * 9)}
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-5">
              <Card variant="navy" className="p-gutter-xl space-y-gutter-lg border-2 border-golden-yellow/60">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-wider text-golden-yellow">
                    TARIF RESMI LAHAN KEMAH
                  </span>
                  <p className="font-display text-headline-lg text-golden-yellow tabular-nums mt-2">
                    {formatRupiah(tarif)}
                    <span className="font-body text-body-md text-on-deep-navy/80">
                      {' '}
                      / area / malam
                    </span>
                  </p>
                </div>

                <div className="border-t border-on-deep-navy/15 pt-gutter-md space-y-2 text-body-sm text-on-deep-navy/85">
                  <p>
                    Status Kapasitas:{' '}
                    <strong className="text-golden-yellow">
                      {capacity_status.camping_configured && capacity_status.kapasitas_camping_default
                        ? `${capacity_status.kapasitas_camping_default} area default`
                        : 'Belum dikonfigurasi'}
                    </strong>
                  </p>
                  <p>Zona waktu check-in dan check-out: Asia/Makassar (WITA).</p>
                </div>

                <Link
                  href="/reservasi-camping"
                  className="w-full min-h-[48px] inline-flex items-center justify-center rounded-full bg-golden-yellow text-on-golden-yellow px-gutter-xl py-3 font-label text-label-lg hover:bg-warm-amber transition-colors"
                >
                  Reservasi Lahan Kemah
                </Link>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
