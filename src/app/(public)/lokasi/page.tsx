import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { GoogleMapEmbed } from '@/components/public/GoogleMapEmbed';
import { PageBanner } from '@/components/public/PageBanner';
import { Card } from '@/components/ui/Card';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Lokasi dan Kontak Tahura Nuraksa',
  description: 'Informasi alamat, peta lokasi, nomor WhatsApp, dan jam operasional Tahura Nuraksa.',
};

export default async function LokasiPage() {
  const data = await getPublicWebsiteContent();
  const { content } = data;

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Lokasi dan Kontak"
        title="Lokasi dan Kontak Resmi"
        subtitle="Informasi alamat, koordinat peta, nomor WhatsApp, serta jam operasional Tahura Nuraksa di Lombok Barat."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <Card variant="white" className="p-gutter-lg flex items-start gap-gutter-md">
              <MapPin className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-title-md text-deep-navy">Alamat Lengkap</h2>
                <p className="font-body text-body-sm text-text-gray mt-1">
                  {content.alamat_lengkap ||
                    'Lombok Barat, Nusa Tenggara Barat (Detail jalan/desa belum diperbarui pengelola).'}
                </p>
              </div>
            </Card>

            <Card variant="white" className="p-gutter-lg flex items-start gap-gutter-md">
              <Phone className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-title-md text-deep-navy">Nomor WhatsApp Resmi</h2>
                <p className="font-body text-body-sm text-text-gray mt-1">
                  {content.nomor_whatsapp || 'Belum dicantumkan oleh pengelola.'}
                </p>
              </div>
            </Card>

            <Card variant="white" className="p-gutter-lg flex items-start gap-gutter-md">
              <Mail className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-title-md text-deep-navy">Email Resmi</h2>
                <p className="font-body text-body-sm text-text-gray mt-1">
                  {content.email_resmi || 'Belum dicantumkan oleh pengelola.'}
                </p>
              </div>
            </Card>

            <Card variant="white" className="p-gutter-lg flex items-start gap-gutter-md">
              <Clock className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-title-md text-deep-navy">Jam Operasional (WITA)</h2>
                <p className="font-body text-body-sm text-text-gray mt-1">
                  {content.jam_operasional || 'Belum dicantumkan oleh pengelola.'}
                </p>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <GoogleMapEmbed
              lat={content.koordinat_lat}
              lng={content.koordinat_lng}
              placeName={content.nama_destinasi || 'Tahura Nuraksa'}
              minHeightClass="min-h-[380px]"
              showInfoLink
            />
          </div>
        </div>
      </section>
    </main>
  );
}
