import type { Metadata } from 'next';
import { PageBanner } from '@/components/public/PageBanner';
import { Card } from '@/components/ui/Card';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Kebijakan dan Ketentuan Tahura Nuraksa',
  description:
    'Kebijakan pemesanan, ketentuan pembayaran tunai, pembatalan, ketentuan camping, dan privasi Tahura Nuraksa.',
};

export default async function KebijakanPage() {
  const data = await getPublicWebsiteContent();
  const { content } = data;

  const sections = [
    {
      title: '1. Kebijakan Pemesanan Online',
      body: content.kebijakan_pemesanan,
      fallback: 'Kebijakan pemesanan belum dikonfigurasi pengelola.',
    },
    {
      title: '2. Ketentuan Pembayaran Tunai di Lokasi',
      body: content.kebijakan_pembayaran,
      fallback: 'Ketentuan pembayaran belum dikonfigurasi pengelola.',
    },
    {
      title: '3. Ketentuan Pembatalan Booking',
      body: content.kebijakan_pembatalan,
      fallback: 'Ketentuan pembatalan khusus belum ditetapkan oleh pengelola di sistem pengaturan.',
    },
    {
      title: '4. Ketentuan Lahan Camping Ground',
      body: content.kebijakan_camping,
      fallback: 'Ketentuan camping belum dikonfigurasi pengelola.',
    },
    {
      title: '5. Kebijakan Privasi Pengunjung',
      body: content.kebijakan_privasi,
      fallback:
        'Kebijakan privasi rinci belum dikonfigurasi pengelola. Data nama, nomor WhatsApp, dan email (opsional) hanya digunakan untuk verifikasi booking dan operasional loket.',
    },
  ];

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Kebijakan dan Ketentuan"
        title="Kebijakan dan Ketentuan Layanan"
        subtitle="Aturan operasional Tahura Nuraksa yang dikelola langsung oleh pengelola melalui pengaturan sistem."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-4xl mx-auto px-page-margin flex flex-col gap-gutter-md">
          {sections.map((sec) => (
            <Card key={sec.title} variant="white" className="p-gutter-xl space-y-2">
              <h2 className="font-headline text-title-lg text-deep-navy">{sec.title}</h2>
              <p className="font-body text-body-md text-text-gray whitespace-pre-line">
                {sec.body || sec.fallback}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
