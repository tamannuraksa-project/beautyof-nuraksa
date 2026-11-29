import Image from 'next/image';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { resolveFooterPartnerLogos } from '@/lib/media/localImages';
import type { WebsiteContentData } from '@/types';

export function PublicFooter({ data }: { data: WebsiteContentData }) {
  const { content } = data;
  const namaDestinasi = content.nama_destinasi || 'Tahura Nuraksa';
  const partnerLogos = resolveFooterPartnerLogos();

  return (
    <footer className="bg-dark-forest text-on-dark-forest pt-section-lg pb-gutter-xl border-t border-on-dark-forest/10 no-print">
      <div className="max-w-7xl mx-auto px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl pb-section-sm border-b border-on-dark-forest/15">
          <div className="md:col-span-5 flex flex-col gap-gutter-md">
            <div className="flex items-center gap-3">
              <BrandLogo size={36} />
              <span className="font-headline text-title-md text-on-dark-forest uppercase">
                {namaDestinasi}
              </span>
            </div>
            <p className="font-body text-body-sm text-sage-green max-w-md">
              {content.deskripsi_singkat}
            </p>
            <div className="rounded-lg bg-deep-navy/70 border border-on-dark-forest/15 p-gutter-md max-w-md">
              <p className="font-label text-label-sm text-golden-yellow">Ketentuan Pembayaran</p>
              <p className="font-body text-body-sm text-on-dark-forest/85 mt-1">
                Pemesanan tiket dan reservasi lahan kemah dilakukan online. Pembayaran dilakukan
                secara tunai langsung di lokasi wisata.
              </p>
            </div>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-headline text-title-md text-on-dark-forest mb-gutter-md">
              Destinasi
            </h3>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-dark-forest/80">
              <li>
                <Link href="/tentang" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/informasi" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Informasi Wisata
                </Link>
              </li>
              <li>
                <Link href="/harga" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Harga Tiket
                </Link>
              </li>
              <li>
                <Link href="/galeri" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Galeri Foto
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-headline text-title-md text-on-dark-forest mb-gutter-md">
              Pemesanan
            </h3>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-dark-forest/80">
              <li>
                <Link href="/pesan-tiket" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Pesan Tiket Masuk
                </Link>
              </li>
              <li>
                <Link href="/camping" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Info Camping Ground
                </Link>
              </li>
              <li>
                <Link href="/reservasi-camping" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Reservasi Lahan Kemah
                </Link>
              </li>
              <li>
                <Link href="/cek-booking" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Cek Status Booking
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-headline text-title-md text-on-dark-forest mb-gutter-md">
              Lokasi dan Kebijakan
            </h3>
            <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-dark-forest/80">
              <li>
                {content.alamat_lengkap
                  ? content.alamat_lengkap
                  : 'Lombok Barat, NTB (Alamat lengkap menunggu pembaruan pengelola)'}
              </li>
              <li>
                {content.nomor_whatsapp
                  ? `WhatsApp: ${content.nomor_whatsapp}`
                  : 'WhatsApp Resmi: Menunggu pembaruan pengelola'}
              </li>
              <li>
                <Link href="/lokasi" className="text-golden-yellow hover:underline py-1 inline-block">
                  Lihat Lokasi dan Kontak
                </Link>
              </li>
              <li>
                <Link href="/kebijakan" className="hover:text-golden-yellow transition-colors py-1 inline-block">
                  Kebijakan dan Ketentuan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="py-gutter-lg border-b border-on-dark-forest/15 flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <span className="font-label text-label-sm uppercase tracking-wider text-sage-green shrink-0">
            Kolaborasi &amp; Mitra Resmi
          </span>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {partnerLogos.map((logo) => (
              <div
                key={logo.id}
                className="rounded-xl bg-deep-navy/55 border border-on-dark-forest/15 px-3.5 py-2 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-white border border-golden-yellow/40 p-1 flex items-center justify-center overflow-hidden shrink-0">
                  {logo.src ? (
                    <Image
                      src={logo.src}
                      alt={`Logo ${logo.label}`}
                      width={40}
                      height={40}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="font-headline text-label-sm text-deep-navy">{logo.initials}</span>
                  )}
                </div>
                <span className="font-label text-label-sm text-on-dark-forest">{logo.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md font-body text-body-sm text-sage-green">
          <p>© 2026 {namaDestinasi} | Prodi PTI | KELOMPOK KKN 94 UNDIKMA.</p>
          <Link href="/admin/login" className="hover:text-golden-yellow transition-colors">
            Portal Petugas
          </Link>
        </div>
      </div>
    </footer>
  );
}
