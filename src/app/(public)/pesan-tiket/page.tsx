import type { Metadata } from 'next';
import { PageBanner } from '@/components/public/PageBanner';
import { TicketBookingClient } from '@/components/booking/TicketBookingClient';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Pesan Tiket Masuk Tahura Nuraksa',
  description:
    'Pemesanan tiket masuk Tahura Nuraksa secara online dengan kode booking dan pembayaran tunai di lokasi.',
};

export default async function PesanTiketPage() {
  const data = await getPublicWebsiteContent();
  const { pricing, capacity_status } = data;

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Pesan Tiket"
        title="Pemesanan Tiket Online"
        subtitle="Lengkapi formulir kunjungan untuk mendapatkan kode booking dan QR Code identitas pemesanan. Pembayaran dilakukan tunai langsung di lokasi Tahura Nuraksa."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-7xl mx-auto px-page-margin">
          <TicketBookingClient
            hargaDomestik={pricing.domestik}
            hargaMancanegara={pricing.mancanegara}
            dailyLimit={
              capacity_status.daily_ticket_limit_configured
                ? capacity_status.kapasitas_kunjungan_harian
                : null
            }
          />
        </div>
      </section>
    </main>
  );
}
