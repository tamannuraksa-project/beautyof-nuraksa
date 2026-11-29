import type { Metadata } from 'next';
import { PageBanner } from '@/components/public/PageBanner';
import { CampingReservationClient } from '@/components/camping/CampingReservationClient';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Reservasi Lahan Kemah Tahura Nuraksa',
  description:
    'Reservasi lahan area camping Tahura Nuraksa secara online. Pengunjung membawa tenda sendiri, tarif Rp10.000 per area per malam, bayar tunai di lokasi.',
};

export default async function ReservasiCampingPage() {
  const data = await getPublicWebsiteContent();
  const { pricing, capacity_status } = data;

  return (
    <main className="flex-1">
      <PageBanner
        tone="forest"
        breadcrumbLabel="Reservasi Lahan Kemah"
        title="Reservasi Lahan Kemah"
        subtitle="Pemesanan area lahan berkemah di Tahura Nuraksa. Pengunjung wajib membawa tenda dan perlengkapan sendiri."
      />

      <section className="py-section-sm lg:py-section-lg bg-cream">
        <div className="max-w-7xl mx-auto px-page-margin">
          <CampingReservationClient
            hargaPerAreaMalam={pricing.camping_per_area_malam}
            campingConfigured={capacity_status.camping_configured}
            kapasitasDefault={capacity_status.kapasitas_camping_default}
          />
        </div>
      </section>
    </main>
  );
}
