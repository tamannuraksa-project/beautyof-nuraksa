import type { Metadata } from 'next';
import { PageBanner } from '@/components/public/PageBanner';
import { CheckBookingClient } from '@/components/booking/CheckBookingClient';

export const metadata: Metadata = {
  title: 'Cek Status Booking Tahura Nuraksa',
  description:
    'Cek status pemesanan tiket masuk atau reservasi lahan kemah Tahura Nuraksa dengan kode booking dan nomor WhatsApp.',
};

export default async function CekBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const initialCode = params?.code ? String(params.code).trim().toUpperCase() : '';

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Cek Booking"
        title="Cek Status Booking"
        subtitle="Masukkan kode booking dan nomor WhatsApp yang digunakan saat pemesanan untuk memeriksa detail, status pembayaran, dan QR Code."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-4xl mx-auto px-page-margin">
          <CheckBookingClient initialCode={initialCode} />
        </div>
      </section>
    </main>
  );
}
