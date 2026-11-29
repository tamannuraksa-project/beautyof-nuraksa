import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Banknote,
  CalendarCheck,
  Compass,
  Info,
  MapPin,
  Phone,
  Tent,
  Trees,
} from 'lucide-react';
import { BlurInText } from '@/components/motion/BlurInText';
import { GoogleMapEmbed } from '@/components/public/GoogleMapEmbed';
import { HeroBackgroundImage } from '@/components/public/HeroBackgroundImage';
import { JustifiedParagraphs } from '@/components/public/JustifiedParagraphs';
import { MotionCard } from '@/components/motion/MotionCard';
import { SplitWordHeading } from '@/components/motion/SplitWordHeading';
import { TypewriterText } from '@/components/motion/TypewriterText';
import { PricingSection } from '@/components/public/PricingSection';
import { GalleryGrid } from '@/components/public/GalleryGrid';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';
import { formatRupiah } from '@/lib/formatting';
import { normalizeImageUrl } from '@/lib/media/imageUrl';
import { resolveLocalSectionImage } from '@/lib/media/localImages';

export const revalidate = 60;

export default async function HomePage() {
  const data = await getPublicWebsiteContent();
  const { content, pricing, capacity_status, fasilitas_terverifikasi, gallery } = data;

  const normalizedHero = normalizeImageUrl(content.hero_image_url);
  const heroSrc = normalizedHero || '/images/hero-placeholder.svg';
  const heroAlt = normalizedHero
    ? 'Pemandangan kawasan wisata alam Tahura Nuraksa di Lombok Barat'
    : 'Placeholder visual utama Tahura Nuraksa, foto resmi akan diunggah pengelola';

  const wisataAlamMedia = resolveLocalSectionImage('wisata-alam');
  const lahanKemahMedia = resolveLocalSectionImage('lahan-kemah');
  const tentangMedia = resolveLocalSectionImage('tentang-nuraksa');

  const cardOneSrc = wisataAlamMedia.src;
  const cardOneAlt = wisataAlamMedia.isCustom
    ? 'Suasana wisata alam tahura Nuraksa Lombok Barat'
    : 'Placeholder suasana hutan tropis Tahura Nuraksa';
  const cardTwoSrc = lahanKemahMedia.src;
  const cardTwoAlt = lahanKemahMedia.isCustom
    ? 'Area lahan kemah Tahura Nuraksa Lombok Barat'
    : 'Placeholder area alam terbuka Lombok Barat';
  const aboutSrc = tentangMedia.src;
  const aboutAlt = tentangMedia.isCustom
    ? 'Profil kawasan wisata alam Tahura Nuraksa Lombok Barat'
    : 'Placeholder suasana hutan tropis Tahura Nuraksa';

  return (
    <main className="flex-1">
      {/* Hero + Keunggulan Operasional Section */}
      <section className="relative bg-deep-navy text-on-deep-navy overflow-hidden">
        <div className="absolute inset-0">
          <HeroBackgroundImage src={heroSrc} alt={heroAlt} />
          <div className="absolute inset-0 bg-gradient-to-r from-deep-navy/90 via-deep-navy/70 to-dark-forest/45" />
          <div className="absolute inset-0 bg-gradient-to-b from-deep-navy/35 via-deep-navy/25 to-deep-navy/85" />
        </div>

        <div className="relative max-w-7xl mx-auto px-page-margin pt-14 pb-16 lg:pt-24 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-lg">
              <BlurInText
                text={`${content.nama_destinasi || 'Tahura Nuraksa'} | Lombok Barat, Nusa Tenggara Barat`}
                className="font-label text-label-sm uppercase tracking-wider text-golden-yellow"
              />

              <SplitWordHeading
                as="h1"
                immediate
                className="font-display text-display-lg-mobile md:text-display-lg text-on-deep-navy text-balance"
                segments={[
                  { text: 'Discover The' },
                  { text: 'Beauty', className: 'text-golden-yellow' },
                  { text: 'Of Nature' },
                ]}
              />

              <TypewriterText
                text={content.deskripsi_singkat}
                className="font-body text-body-lg text-on-deep-navy/90 max-w-xl"
              />

              <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                <Link
                  href="/pesan-tiket"
                  className="min-h-[48px] inline-flex items-center justify-center gap-gutter-sm rounded-full bg-golden-yellow text-on-golden-yellow px-gutter-xl py-3.5 font-label text-label-lg hover:bg-warm-amber transition-colors duration-state-change shadow-lg"
                >
                  <span>Pesan Tiket</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  href="/reservasi-camping"
                  className="min-h-[48px] inline-flex items-center justify-center gap-gutter-sm rounded-full border border-on-deep-navy/45 bg-deep-navy/60 text-on-deep-navy px-gutter-xl py-3.5 font-label text-label-lg hover:border-golden-yellow hover:text-golden-yellow transition-colors duration-state-change"
                >
                  <Tent className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Reservasi Lahan Kemah</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative hidden md:grid grid-cols-2 gap-gutter-md items-start">
              <MotionCard
                index={0}
                immediate
                className="rounded-xl overflow-hidden bg-dark-forest border border-on-deep-navy/15 shadow-2xl translate-y-6 group"
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <Image
                    src={cardOneSrc}
                    alt={cardOneAlt}
                    width={600}
                    height={800}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-hover ease-card-hover"
                  />
                </div>
                <div className="p-gutter-md flex items-center justify-between gap-2 bg-dark-forest">
                  <div>
                    <p className="font-headline text-title-md text-on-dark-forest">Wisata Alam</p>
                    <p className="font-body text-label-sm text-sage-green">
                      {wisataAlamMedia.isCustom ? 'Tahura Nuraksa' : 'Placeholder Visual'}
                    </p>
                  </div>
                  <Trees className="w-5 h-5 text-golden-yellow shrink-0" aria-hidden="true" />
                </div>
              </MotionCard>

              <MotionCard
                index={1}
                immediate
                className="rounded-xl overflow-hidden bg-dark-forest border border-on-deep-navy/15 shadow-2xl group"
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <Image
                    src={cardTwoSrc}
                    alt={cardTwoAlt}
                    width={600}
                    height={800}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-hover ease-card-hover"
                  />
                </div>
                <div className="p-gutter-md flex items-center justify-between gap-2 bg-dark-forest">
                  <div>
                    <p className="font-headline text-title-md text-on-dark-forest">Lahan Kemah</p>
                    <p className="font-body text-label-sm text-sage-green">Lombok Barat</p>
                  </div>
                  <Tent className="w-5 h-5 text-golden-yellow shrink-0" aria-hidden="true" />
                </div>
              </MotionCard>
            </div>
          </div>

          {/* Keunggulan Operasional (masih di atas background Hero) */}
          <div className="mt-14 lg:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            <MotionCard
              index={0}
              className="rounded-xl bg-deep-navy/80 backdrop-blur-sm border border-on-deep-navy/15 p-gutter-lg flex flex-col gap-gutter-md shadow-lg hover:border-golden-yellow/40 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-golden-yellow/15 border border-golden-yellow/30 flex items-center justify-center text-golden-yellow">
                <Banknote className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-headline text-title-lg text-on-deep-navy">Tarif Transparan</h2>
              <p className="font-body text-body-sm text-on-deep-navy/90">
                Tiket domestik {formatRupiah(pricing.domestik)}/orang, mancanegara{' '}
                {formatRupiah(pricing.mancanegara)}/orang, dan lahan kemah{' '}
                {formatRupiah(pricing.camping_per_area_malam)}/area/malam.
              </p>
            </MotionCard>

            <MotionCard
              index={1}
              className="rounded-xl bg-deep-navy/80 backdrop-blur-sm border border-on-deep-navy/15 p-gutter-lg flex flex-col gap-gutter-md shadow-lg hover:border-golden-yellow/40 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-golden-yellow/15 border border-golden-yellow/30 flex items-center justify-center text-golden-yellow">
                <CalendarCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-headline text-title-lg text-on-deep-navy">Booking Online</h2>
              <p className="font-body text-body-sm text-on-deep-navy/90">
                Pemesanan tiket dan lahan kemah menghasilkan kode booking unik serta QR Code identitas
                kunjungan.
              </p>
            </MotionCard>

            <MotionCard
              index={2}
              className="rounded-xl bg-deep-navy/80 backdrop-blur-sm border border-on-deep-navy/15 p-gutter-lg flex flex-col gap-gutter-md shadow-lg hover:border-golden-yellow/40 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-golden-yellow/15 border border-golden-yellow/30 flex items-center justify-center text-golden-yellow">
                <Tent className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-headline text-title-lg text-on-deep-navy">Lahan Kemah Mandiri</h2>
              <p className="font-body text-body-sm text-on-deep-navy/90">
                Pengelola menyediakan area lahan camping. Pengunjung membawa tenda dan perlengkapan
                pribadi masing-masing.
              </p>
            </MotionCard>

            <MotionCard
              index={3}
              className="rounded-xl bg-deep-navy/80 backdrop-blur-sm border border-on-deep-navy/15 p-gutter-lg flex flex-col gap-gutter-md shadow-lg hover:border-golden-yellow/40 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-golden-yellow/15 border border-golden-yellow/30 flex items-center justify-center text-golden-yellow">
                <Compass className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-headline text-title-lg text-on-deep-navy">Tunai di Lokasi</h2>
              <p className="font-body text-body-sm text-on-deep-navy/90">
                Seluruh pembayaran dilakukan secara tunai langsung kepada petugas saat tiba di lokasi
                Tahura Nuraksa.
              </p>
            </MotionCard>
          </div>
        </div>

        <div className="relative w-full overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 56"
            fill="none"
            preserveAspectRatio="none"
            className="w-full h-10 md:h-14 block"
            aria-hidden="true"
          >
            <path d="M0 56H1440V18C1200 52 960 4 720 22C480 40 240 8 0 32V56Z" fill="#F7F5EC" />
          </svg>
        </div>
      </section>

      {/* Tentang Singkat */}
      <section id="tentang" className="bg-cream text-on-cream py-section-lg">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 relative">
              <div className="rounded-xl overflow-hidden shadow-xl aspect-[4/3] bg-dark-forest">
                <Image
                  src={aboutSrc}
                  alt={aboutAlt}
                  width={800}
                  height={600}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:flex items-center gap-3 rounded-lg bg-deep-navy text-on-deep-navy px-gutter-lg py-gutter-md shadow-xl absolute -bottom-6 right-6 border border-golden-yellow/30">
                <MapPin className="w-6 h-6 text-golden-yellow shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-headline text-label-lg text-on-deep-navy">Lombok Barat</p>
                  <p className="font-body text-label-sm text-sage-green">Nusa Tenggara Barat</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:pl-gutter-lg flex flex-col items-start gap-gutter-md">
              <span className="font-label text-label-sm uppercase tracking-wider text-forest-green">
                TENTANG TAHURA NURAKSA
              </span>
              <SplitWordHeading
                as="h2"
                className="font-display text-display-md-mobile md:text-display-md text-deep-navy text-balance"
                segments={[
                  { text: 'More Than Just A' },
                  {
                    text: 'Destination',
                    className:
                      'inline-block bg-deep-navy text-golden-yellow px-3 py-0.5 rounded-md',
                  },
                ]}
              />
              <JustifiedParagraphs
                text={content.tentang_profil || content.deskripsi_singkat}
                className="font-body text-body-lg text-light-on-surface-variant"
                gapClassName="space-y-3 max-w-prose"
              />
              <div className="pt-2 flex flex-wrap gap-gutter-sm">
                <Link
                  href="/tentang"
                  className="min-h-[44px] inline-flex items-center justify-center gap-gutter-sm rounded-full bg-forest-green text-on-forest-green px-gutter-xl py-3 font-label text-label-lg hover:bg-dark-forest transition-colors duration-state-change"
                >
                  <span>Profil Tahura Nuraksa</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/informasi"
                  className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-forest-green text-forest-green px-gutter-lg py-3 font-label text-label-lg hover:bg-forest-green hover:text-on-forest-green transition-colors duration-state-change"
                >
                  Ketentuan Kunjungan
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Keunggulan / Fasilitas Terverifikasi */}
      <section className="bg-light-surface-container-low text-light-on-surface py-section-lg">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-section-sm">
            <div>
              <span className="font-label text-label-sm uppercase tracking-wider text-forest-green">
                INFORMASI WISATA
              </span>
              <SplitWordHeading
                as="h2"
                text="Fasilitas dan Layanan Terverifikasi"
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy mt-1 text-balance"
              />
            </div>
            <Link
              href="/informasi"
              className="min-h-[44px] inline-flex items-center gap-2 font-label text-label-lg text-forest-green hover:underline"
            >
              <span>Baca panduan kunjungan lengkap</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {fasilitas_terverifikasi.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {fasilitas_terverifikasi.map((item, idx) => (
                <MotionCard
                  key={`${item}-${idx}`}
                  index={idx}
                  className={`rounded-xl bg-cream border border-light-outline-variant/50 p-gutter-lg shadow-sm hover:shadow-md flex flex-col justify-between gap-gutter-sm transition-shadow duration-200 ${
                    idx % 2 === 1 ? 'lg:translate-y-3' : ''
                  }`}
                >
                  <span className="font-mono text-label-sm text-forest-green">
                    0{idx + 1}
                  </span>
                  <h3 className="font-headline text-title-md text-deep-navy">{item}</h3>
                </MotionCard>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-cream border border-light-outline-variant/60 p-gutter-xl flex items-start gap-3">
              <Info className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-headline text-title-md text-deep-navy">
                  Daftar Fasilitas Menunggu Pembaruan Pengelola
                </h3>
                <p className="font-body text-body-sm text-text-gray mt-1">
                  Informasi fasilitas resmi Tahura Nuraksa belum dicantumkan pengelola di sistem dan
                  akan tampil otomatis setelah diverifikasi melalui dashboard admin.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Harga Tiket dan Camping */}
      <PricingSection
        pricing={pricing}
        campingConfigured={capacity_status.camping_configured}
      />

      {/* Sorotan Camping Ground */}
      <section className="relative bg-dark-forest text-on-dark-forest overflow-hidden py-section-lg">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-gutter-md">
              <span className="font-label text-label-sm uppercase tracking-wider text-golden-yellow">
                CAMPING GROUND
              </span>
              <SplitWordHeading
                as="h2"
                text="Your Nature Escape Starts Here"
                className="font-display text-display-md-mobile md:text-display-md text-on-dark-forest text-balance"
              />
              <p className="font-body text-body-lg text-on-dark-forest/85 max-w-xl text-pretty">
                {content.kebijakan_camping}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md w-full pt-2">
                <MotionCard
                  as="div"
                  index={0}
                  hoverY={-4}
                  className="rounded-lg bg-deep-navy/70 border border-on-dark-forest/15 p-gutter-md"
                >
                  <p className="font-label text-label-sm text-golden-yellow">Jenis Layanan</p>
                  <p className="font-body text-body-sm text-on-dark-forest mt-1">
                    Lahan area camping saja
                  </p>
                </MotionCard>
                <MotionCard
                  as="div"
                  index={1}
                  hoverY={-4}
                  className="rounded-lg bg-deep-navy/70 border border-on-dark-forest/15 p-gutter-md"
                >
                  <p className="font-label text-label-sm text-golden-yellow">Perlengkapan</p>
                  <p className="font-body text-body-sm text-on-dark-forest mt-1">
                    Bawa tenda sendiri
                  </p>
                </MotionCard>
                <MotionCard
                  as="div"
                  index={2}
                  hoverY={-4}
                  className="rounded-lg bg-deep-navy/70 border border-on-dark-forest/15 p-gutter-md"
                >
                  <p className="font-label text-label-sm text-golden-yellow">Pembayaran</p>
                  <p className="font-body text-body-sm text-on-dark-forest mt-1">
                    Tunai di lokasi
                  </p>
                </MotionCard>
              </div>
            </div>

            <div className="lg:col-span-5">
              <MotionCard
                as="div"
                index={1}
                hoverY={-4}
                className="rounded-xl bg-deep-navy/95 border border-golden-yellow/40 p-gutter-xl shadow-2xl flex flex-col gap-gutter-lg"
              >
                <div className="flex items-start gap-3 rounded-lg bg-forest-green/60 border border-sage-green/30 p-gutter-md">
                  <Info className="w-5 h-5 text-golden-yellow shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-body text-body-sm text-on-deep-navy text-pretty">
                    Tidak tersedia penyewaan tenda. Pengunjung wajib membawa tenda dan perlengkapan
                    berkemah masing-masing.
                  </p>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-on-deep-navy/15 pb-gutter-md">
                  <span className="font-body text-body-md text-sage-green">Tarif Lahan Kemah</span>
                  <span className="font-headline text-title-lg text-golden-yellow tabular-nums">
                    {formatRupiah(pricing.camping_per_area_malam)}{' '}
                    <span className="text-body-sm font-body text-on-deep-navy/80">
                      / area / malam
                    </span>
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-gutter-sm">
                  <Link
                    href="/reservasi-camping"
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-gutter-sm rounded-full bg-golden-yellow text-on-golden-yellow px-gutter-lg py-3 font-label text-label-lg hover:bg-warm-amber transition-colors duration-state-change"
                  >
                    <span>Reservasi Lahan Kemah</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/camping"
                    className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-on-deep-navy/35 text-on-deep-navy px-gutter-lg py-3 font-label text-label-lg hover:border-golden-yellow hover:text-golden-yellow transition-colors"
                  >
                    Detail
                  </Link>
                </div>
              </MotionCard>
            </div>
          </div>
        </div>
      </section>

      {/* Galeri Foto */}
      <section className="bg-light-surface-container-low text-light-on-surface py-section-lg">
        <div className="max-w-7xl mx-auto px-page-margin">
          <GalleryGrid items={gallery} />
          <div className="mt-gutter-xl text-center">
            <Link
              href="/galeri"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-forest-green text-forest-green px-gutter-xl py-2.5 font-label text-label-lg hover:bg-forest-green hover:text-on-forest-green transition-colors"
            >
              <span>Buka Halaman Galeri</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Lokasi & Kontak */}
      <section className="bg-cream text-on-cream py-section-lg">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-lg">
              <div>
                <span className="font-label text-label-sm uppercase tracking-wider text-forest-green">
                  LOKASI DAN KONTAK
                </span>
                <SplitWordHeading
                  as="h2"
                  text="Kunjungi Tahura Nuraksa"
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy mt-1"
                />
                <p className="font-body text-body-md text-light-on-surface-variant mt-2 text-pretty">
                  Lombok Barat, Nusa Tenggara Barat, Indonesia. Informasi resmi pengelola akan
                  tampil di bawah ini sesuai pengaturan sistem.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-md">
                <MotionCard
                  as="div"
                  index={0}
                  hoverY={-4}
                  className="rounded-xl bg-light-surface-container-low p-gutter-lg border border-light-outline-variant/50 shadow-sm hover:shadow-md flex items-start gap-gutter-md transition-shadow duration-200"
                >
                  <MapPin className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-headline text-title-md text-deep-navy">Alamat Resmi</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      {content.alamat_lengkap ||
                        'Alamat lengkap di Lombok Barat belum diisi oleh pengelola resmi.'}
                    </p>
                  </div>
                </MotionCard>

                <MotionCard
                  as="div"
                  index={1}
                  hoverY={-4}
                  className="rounded-xl bg-light-surface-container-low p-gutter-lg border border-light-outline-variant/50 shadow-sm hover:shadow-md flex items-start gap-gutter-md transition-shadow duration-200"
                >
                  <Phone className="w-5 h-5 text-forest-green shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="font-headline text-title-md text-deep-navy">
                      Kontak dan Jam Operasional
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      WhatsApp: {content.nomor_whatsapp || 'Belum dicantumkan pengelola'}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Jam Operasional: {content.jam_operasional || 'Belum dicantumkan pengelola'}
                    </p>
                  </div>
                </MotionCard>
              </div>
            </div>

            <div className="lg:col-span-7">
              <GoogleMapEmbed
                lat={content.koordinat_lat}
                lng={content.koordinat_lng}
                placeName={content.nama_destinasi || 'Tahura Nuraksa'}
                minHeightClass="min-h-[320px]"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
