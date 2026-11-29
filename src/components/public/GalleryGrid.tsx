'use client';

import * as React from 'react';
import Image from 'next/image';
import { Image as ImageIcon, X } from 'lucide-react';
import { MotionButtonCard } from '@/components/motion/MotionCard';
import { SplitWordHeading } from '@/components/motion/SplitWordHeading';
import { normalizeImageUrl } from '@/lib/media/imageUrl';
import type { GalleryItem } from '@/types';

const PLACEHOLDER_ITEMS = [
  {
    id: 'ph-1',
    judul: 'Slot Foto Utama Destinasi (Placeholder)',
    deskripsi: 'Foto resmi suasana kawasan Tahura Nuraksa akan ditampilkan setelah diunggah pengelola.',
    src: '/images/gallery-placeholder.svg',
  },
  {
    id: 'ph-2',
    judul: 'Slot Foto Area Camping (Placeholder)',
    deskripsi: 'Foto resmi area lahan kemah Tahura Nuraksa akan ditambahkan oleh admin.',
    src: '/images/gallery-placeholder.svg',
  },
  {
    id: 'ph-3',
    judul: 'Slot Foto Lingkungan Alam (Placeholder)',
    deskripsi: 'Dokumentasi visual kawasan wisata alam Lombok Barat (belum diunggah).',
    src: '/images/gallery-placeholder.svg',
  },
];

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [activePhoto, setActivePhoto] = React.useState<{
    src: string;
    judul: string;
    deskripsi: string;
  } | null>(null);

  React.useEffect(() => {
    if (!activePhoto) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhoto(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activePhoto]);

  const hasOfficialPhotos = items.length > 0;

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-section-sm">
        <div>
          <span className="font-label text-label-sm uppercase tracking-wider text-forest-green">
            GALERI WISATA
          </span>
          <SplitWordHeading
            as="h2"
            text="Potret Suasana Tahura Nuraksa"
            className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy mt-1"
          />
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-soft-gray text-deep-navy px-4 py-1.5 font-label text-label-sm w-fit">
          <ImageIcon className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
          {hasOfficialPhotos
            ? `${items.length} foto terverifikasi pengelola`
            : 'Placeholder visual: foto resmi belum diunggah pengelola'}
        </span>
      </div>

      {hasOfficialPhotos ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
          {items.map((item, idx) => {
            const safeSrc = normalizeImageUrl(item.image_url) || '/images/gallery-placeholder.svg';
            const spanClass =
              idx === 0
                ? 'md:col-span-7 aspect-[16/10]'
                : idx === 1
                  ? 'md:col-span-5 aspect-[16/10] md:aspect-auto'
                  : 'md:col-span-4 aspect-[4/3]';
            return (
              <MotionButtonCard
                key={item.galeri_id}
                index={idx}
                onClick={() =>
                  setActivePhoto({
                    src: safeSrc,
                    judul: item.judul,
                    deskripsi: item.deskripsi,
                  })
                }
                className={`${spanClass} group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl text-left bg-dark-forest transition-shadow duration-200`}
              >
                <Image
                  src={safeSrc}
                  alt={item.judul}
                  width={800}
                  height={600}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-hover ease-card-hover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep-navy/85 via-transparent to-transparent flex items-end p-gutter-lg">
                  <div>
                    <p className="font-headline text-title-md text-on-deep-navy">{item.judul}</p>
                    {item.deskripsi && (
                      <p className="font-body text-label-sm text-sage-green line-clamp-1 mt-0.5">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>
                </div>
              </MotionButtonCard>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {PLACEHOLDER_ITEMS.map((ph, idx) => (
            <MotionButtonCard
              key={ph.id}
              index={idx}
              onClick={() =>
                setActivePhoto({
                  src: ph.src,
                  judul: ph.judul,
                  deskripsi: ph.deskripsi,
                })
              }
              className="group rounded-xl overflow-hidden bg-cream border border-light-outline-variant/60 shadow-sm hover:shadow-lg text-left flex flex-col transition-shadow duration-200"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-dark-forest relative">
                <Image
                  src={ph.src}
                  alt={ph.judul}
                  width={800}
                  height={600}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-card-hover ease-card-hover"
                />
                <span className="absolute top-3 left-3 rounded-full bg-deep-navy/90 text-golden-yellow px-3 py-1 font-label text-label-sm">
                  Placeholder Foto
                </span>
              </div>
              <div className="p-gutter-md">
                <p className="font-headline text-title-md text-deep-navy">{ph.judul}</p>
                <p className="font-body text-body-sm text-text-gray mt-1">{ph.deskripsi}</p>
              </div>
            </MotionButtonCard>
          ))}
        </div>
      )}

      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/90 flex items-center justify-center p-gutter-lg"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.judul}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePhoto(null);
          }}
        >
          <div className="relative max-w-3xl w-full bg-dark-forest rounded-xl overflow-hidden shadow-2xl border border-on-dark-forest/15">
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Tutup pratinjau foto"
              className="absolute top-4 right-4 z-10 min-w-[44px] min-h-[44px] rounded-full bg-deep-navy/85 text-on-deep-navy flex items-center justify-center hover:bg-golden-yellow hover:text-on-golden-yellow transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <Image
              src={activePhoto.src}
              alt={activePhoto.judul}
              width={1200}
              height={800}
              className="w-full max-h-[70vh] object-cover"
            />
            <div className="p-gutter-lg">
              <p className="font-headline text-title-md text-on-dark-forest">{activePhoto.judul}</p>
              {activePhoto.deskripsi && (
                <p className="font-body text-body-sm text-sage-green mt-1">{activePhoto.deskripsi}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
