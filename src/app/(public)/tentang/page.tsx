import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Info, MapPin, Banknote, Tent } from 'lucide-react';
import { JustifiedParagraphs } from '@/components/public/JustifiedParagraphs';
import { PageBanner } from '@/components/public/PageBanner';
import { Card } from '@/components/ui/Card';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';
import { resolveLocalSectionImage } from '@/lib/media/localImages';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Tentang Tahura Nuraksa, Lombok Barat',
  description: 'Profil destinasi wisata alam Tahura Nuraksa di Lombok Barat, Nusa Tenggara Barat.',
};

export default async function TentangPage() {
  const data = await getPublicWebsiteContent();
  const { content } = data;
  const tentangMedia = resolveLocalSectionImage('tentang-nuraksa');
  const coverImage = tentangMedia.src;

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Tentang Tahura Nuraksa"
        title="Mengenal Tahura Nuraksa"
        subtitle="Profil destinasi wisata alam di Lombok Barat, Nusa Tenggara Barat, berdasarkan informasi resmi yang dikelola pengelola."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden bg-dark-forest shadow-lg aspect-[4/3] relative">
              <Image
                src={coverImage}
                alt={
                  tentangMedia.isCustom
                    ? 'Profil kawasan wisata alam Tahura Nuraksa Lombok Barat'
                    : 'Placeholder profil visual Tahura Nuraksa'
                }
                width={800}
                height={600}
                className="w-full h-full object-cover"
              />
              {!tentangMedia.isCustom && (
                <span className="absolute top-4 left-4 rounded-full bg-deep-navy/90 text-golden-yellow px-3 py-1 font-label text-label-sm">
                  Placeholder Foto Resmi
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-light-primary-container text-light-on-primary-container px-4 py-1.5 font-label text-label-sm">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Lombok Barat, Nusa Tenggara Barat</span>
            </span>

            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy text-balance">
              {content.nama_destinasi || 'Tahura Nuraksa'}
            </h2>

            <p className="font-body text-body-md text-text-gray text-pretty">
              {content.deskripsi_singkat}
            </p>

            {content.tentang_profil ? (
              <div className="rounded-xl bg-light-surface-container-low p-gutter-lg border border-light-outline-variant/60">
                <JustifiedParagraphs
                  text={content.tentang_profil}
                  className="font-body text-body-md text-deep-navy"
                  gapClassName="space-y-3"
                />
              </div>
            ) : (
              <div className="rounded-xl bg-light-surface-container-low p-gutter-lg border border-light-outline-variant/60 flex items-start gap-3">
                <Info className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-body text-body-sm text-text-gray">
                  Narasi profil lengkap dan sejarah resmi Tahura Nuraksa belum ditambahkan oleh
                  pengelola. Konten dapat diperbarui langsung melalui dashboard Super Admin tanpa
                  mengubah kode website.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-2">
              <Card variant="white" className="p-gutter-lg">
                <div className="flex items-center gap-2 text-forest-green font-label text-label-sm">
                  <Banknote className="w-4 h-4" aria-hidden="true" />
                  <span>Sistem Pembayaran</span>
                </div>
                <p className="font-headline text-title-md text-deep-navy mt-1">Tunai di Lokasi</p>
                <p className="font-body text-body-sm text-text-gray mt-1">
                  Pemesanan dilakukan secara online, sedangkan pembayaran diselesaikan tunai saat
                  kedatangan.
                </p>
              </Card>

              <Card variant="white" className="p-gutter-lg">
                <div className="flex items-center gap-2 text-forest-green font-label text-label-sm">
                  <Tent className="w-4 h-4" aria-hidden="true" />
                  <span>Area Berkemah</span>
                </div>
                <p className="font-headline text-title-md text-deep-navy mt-1">Lahan Kemah</p>
                <p className="font-body text-body-sm text-text-gray mt-1">
                  Tersedia lahan area camping. Pengunjung wajib membawa tenda dan perlengkapan
                  sendiri.
                </p>
              </Card>
            </div>

            <div className="flex flex-wrap gap-gutter-sm pt-2">
              <Link
                href="/pesan-tiket"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-golden-yellow text-on-golden-yellow px-gutter-xl py-2.5 font-label text-label-lg hover:bg-warm-amber transition-colors"
              >
                Pesan Tiket Masuk
              </Link>
              <Link
                href="/informasi"
                className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-forest-green text-forest-green px-gutter-lg py-2.5 font-label text-label-lg hover:bg-forest-green hover:text-on-forest-green transition-colors"
              >
                Informasi Wisata
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
