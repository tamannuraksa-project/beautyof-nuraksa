import Link from 'next/link';
import { CheckCircle2, Globe, Info, Banknote, Tent, Ticket } from 'lucide-react';
import { MotionCard } from '@/components/motion/MotionCard';
import { SplitWordHeading } from '@/components/motion/SplitWordHeading';
import { formatRupiah } from '@/lib/formatting';

export function PricingSection({
  pricing,
  campingConfigured,
}: {
  pricing: {
    domestik: number;
    mancanegara: number;
    camping_per_area_malam: number;
  };
  campingConfigured: boolean;
}) {
  return (
    <section id="harga-tiket" className="bg-cream text-on-cream py-section-lg">
      <div className="max-w-7xl mx-auto px-page-margin">
        <div className="text-center max-w-2xl mx-auto mb-section-sm">
          <span className="font-label text-label-sm uppercase tracking-wider text-forest-green">
            TARIF RESMI
          </span>
          <SplitWordHeading
            as="h2"
            text="Informasi Harga Tiket dan Lahan Kemah"
            className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy mt-1 text-balance"
          />
          <p className="font-body text-body-md text-light-on-surface-variant mt-2 text-pretty">
            Pemesanan dilakukan secara online. Pembayaran dilakukan secara tunai langsung di lokasi
            Tahura Nuraksa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <MotionCard
            index={0}
            className="rounded-xl bg-light-surface-container-low text-light-on-surface p-gutter-xl shadow-md hover:shadow-xl border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-lg h-full transition-shadow duration-200"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-gutter-md">
                <Ticket className="w-7 h-7 text-forest-green shrink-0" aria-hidden="true" />
                <span className="rounded-full bg-soft-gray text-deep-navy px-3 py-1 font-label text-label-sm">
                  Tiket Masuk
                </span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-navy">Pengunjung Domestik</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Untuk wisatawan lokal dan nusantara
              </p>
              <p className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green tabular-nums mt-gutter-lg">
                {formatRupiah(pricing.domestik)}{' '}
                <span className="font-body text-body-sm text-light-on-surface-variant">/ orang</span>
              </p>
              <ul className="mt-gutter-md flex flex-col gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                  <span>Pemesanan online dan kode QR identitas</span>
                </li>
                <li className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                  <span>Pembayaran tunai di loket lokasi</span>
                </li>
              </ul>
            </div>
            <Link
              href="/pesan-tiket"
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full border border-forest-green text-forest-green py-3 px-gutter-lg font-label text-label-lg hover:bg-forest-green hover:text-on-forest-green transition-colors duration-state-change"
            >
              Pesan Tiket Domestik
            </Link>
          </MotionCard>

          <MotionCard
            index={1}
            className="rounded-xl bg-light-surface-container-low text-light-on-surface p-gutter-xl shadow-md hover:shadow-xl border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-lg h-full transition-shadow duration-200"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-gutter-md">
                <Globe className="w-7 h-7 text-forest-green shrink-0" aria-hidden="true" />
                <span className="rounded-full bg-soft-gray text-deep-navy px-3 py-1 font-label text-label-sm">
                  Mancanegara
                </span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-navy">Pengunjung Mancanegara</h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                Untuk wisatawan asing
              </p>
              <p className="font-headline text-headline-lg-mobile md:text-headline-lg text-forest-green tabular-nums mt-gutter-lg">
                {formatRupiah(pricing.mancanegara)}{' '}
                <span className="font-body text-body-sm text-light-on-surface-variant">/ orang</span>
              </p>
              <ul className="mt-gutter-md flex flex-col gap-gutter-sm font-body text-body-sm text-light-on-surface-variant">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                  <span>Pemesanan online dan kode QR identitas</span>
                </li>
                <li className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
                  <span>Pembayaran tunai di loket lokasi</span>
                </li>
              </ul>
            </div>
            <Link
              href="/pesan-tiket"
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full border border-forest-green text-forest-green py-3 px-gutter-lg font-label text-label-lg hover:bg-forest-green hover:text-on-forest-green transition-colors duration-state-change"
            >
              Pesan Tiket Mancanegara
            </Link>
          </MotionCard>

          <MotionCard
            index={2}
            className="rounded-xl bg-deep-navy text-on-deep-navy p-gutter-xl shadow-xl hover:shadow-2xl border-2 border-golden-yellow flex flex-col justify-between gap-gutter-lg h-full transition-shadow duration-200"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-gutter-md">
                <Tent className="w-7 h-7 text-golden-yellow shrink-0" aria-hidden="true" />
                <span className="rounded-full bg-golden-yellow text-on-golden-yellow px-3 py-1 font-label text-label-sm">
                  Lahan Kemah
                </span>
              </div>
              <h3 className="font-headline text-title-lg text-on-deep-navy">
                Reservasi Lahan Kemah
              </h3>
              <p className="font-body text-body-sm text-sage-green mt-1">
                Khusus penyediaan area camping
              </p>
              <p className="font-headline text-headline-lg-mobile md:text-headline-lg text-golden-yellow tabular-nums mt-gutter-lg">
                {formatRupiah(pricing.camping_per_area_malam)}{' '}
                <span className="font-body text-body-sm text-on-deep-navy/80">/ area / malam</span>
              </p>
              <ul className="mt-gutter-md flex flex-col gap-gutter-sm font-body text-body-sm text-on-deep-navy/85">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-golden-yellow shrink-0" aria-hidden="true" />
                  <span>Hanya lahan camping (tanpa sewa tenda)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-golden-yellow shrink-0" aria-hidden="true" />
                  <span>Pengunjung wajib membawa tenda sendiri</span>
                </li>
                <li className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-golden-yellow shrink-0" aria-hidden="true" />
                  <span>
                    {campingConfigured
                      ? 'Pembayaran tunai di lokasi'
                      : 'Kapasitas menunggu konfigurasi pengelola'}
                  </span>
                </li>
              </ul>
            </div>
            <Link
              href="/reservasi-camping"
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-full bg-golden-yellow text-on-golden-yellow py-3 px-gutter-lg font-label text-label-lg hover:bg-warm-amber transition-colors duration-state-change"
            >
              Reservasi Lahan Kemah
            </Link>
          </MotionCard>
        </div>
      </div>
    </section>
  );
}
