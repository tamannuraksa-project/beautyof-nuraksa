import type { Metadata } from 'next';
import { PageBanner } from '@/components/public/PageBanner';
import { GalleryGrid } from '@/components/public/GalleryGrid';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Galeri Tahura Nuraksa',
  description: 'Galeri dokumentasi visual wisata alam Tahura Nuraksa Lombok Barat.',
};

export default async function GaleriPage() {
  const data = await getPublicWebsiteContent();

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Galeri"
        title="Galeri Wisata Tahura Nuraksa"
        subtitle="Dokumentasi foto kawasan wisata alam dan lahan kemah yang dikelola langsung oleh pengelola resmi."
      />

      <section className="py-section-sm lg:py-section-lg bg-light-surface-container-low">
        <div className="max-w-7xl mx-auto px-page-margin">
          <GalleryGrid items={data.gallery} />
        </div>
      </section>
    </main>
  );
}
