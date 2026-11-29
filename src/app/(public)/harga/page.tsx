import type { Metadata } from 'next';
import { PageBanner } from '@/components/public/PageBanner';
import { PricingSection } from '@/components/public/PricingSection';
import { Card } from '@/components/ui/Card';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';
import { formatRupiah } from '@/lib/formatting';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Harga Tiket dan Tarif Lahan Kemah Tahura Nuraksa',
  description: 'Tabel tarif resmi tiket masuk domestik, mancanegara, dan reservasi lahan kemah Tahura Nuraksa.',
};

export default async function HargaPage() {
  const data = await getPublicWebsiteContent();
  const { pricing, capacity_status } = data;

  return (
    <main className="flex-1">
      <PageBanner
        breadcrumbLabel="Harga Tiket"
        title="Tarif Resmi Tahura Nuraksa"
        subtitle="Daftar harga resmi tiket masuk pengunjung dan reservasi lahan kemah. Seluruh pembayaran dilakukan secara tunai di lokasi."
      />

      <section className="pt-section-sm bg-cream">
        <div className="max-w-4xl mx-auto px-page-margin">
          <Card variant="white" className="overflow-hidden">
            <div className="p-gutter-lg border-b border-light-outline-variant/50">
              <h2 className="font-headline text-title-lg text-deep-navy">Tabel Tarif Layanan</h2>
              <p className="font-body text-body-sm text-text-gray mt-1">
                Tarif diambil langsung dari pengaturan sistem dan tersimpan sebagai snapshot saat
                pemesanan dibuat.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-soft-gray text-deep-navy font-label text-label-sm uppercase">
                    <th className="px-gutter-lg py-3">Jenis Layanan</th>
                    <th className="px-gutter-lg py-3">Keterangan</th>
                    <th className="px-gutter-lg py-3 text-right">Harga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40 font-body text-body-md">
                  <tr>
                    <td className="px-gutter-lg py-4 font-semibold text-deep-navy">Domestik</td>
                    <td className="px-gutter-lg py-4 text-text-gray">
                      Tiket masuk pengunjung Indonesia
                    </td>
                    <td className="px-gutter-lg py-4 text-right font-mono text-forest-green font-semibold tabular-nums">
                      {formatRupiah(pricing.domestik)}/orang
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-lg py-4 font-semibold text-deep-navy">Mancanegara</td>
                    <td className="px-gutter-lg py-4 text-text-gray">
                      Tiket masuk pengunjung asing
                    </td>
                    <td className="px-gutter-lg py-4 text-right font-mono text-forest-green font-semibold tabular-nums">
                      {formatRupiah(pricing.mancanegara)}/orang
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-lg py-4 font-semibold text-deep-navy">
                      Reservasi Lahan Kemah
                    </td>
                    <td className="px-gutter-lg py-4 text-text-gray">
                      Khusus area lahan (pengunjung membawa tenda sendiri)
                    </td>
                    <td className="px-gutter-lg py-4 text-right font-mono text-forest-green font-semibold tabular-nums">
                      {formatRupiah(pricing.camping_per_area_malam)}/area/malam
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </section>

      <PricingSection
        pricing={pricing}
        campingConfigured={capacity_status.camping_configured}
      />
    </main>
  );
}
