import fs from 'node:fs';
import path from 'node:path';

const SUPPORTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];
const LOGO_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];
const FALLBACK_PLACEHOLDER = '/images/gallery-placeholder.svg';

/**
 * Mencari file gambar lokal pada folder `public/image/<baseName>.(png|jpg|jpeg|webp)`
 * dan fallback aman ke placeholder apabila file belum ditambahkan pengelola.
 */
export function resolveLocalSectionImage(baseName: string): {
  src: string;
  isCustom: boolean;
} {
  const imageDir = path.join(process.cwd(), 'public', 'image');
  for (const ext of SUPPORTED_EXTENSIONS) {
    const fileName = `${baseName}${ext}`;
    const fullPath = path.join(imageDir, fileName);
    if (fs.existsSync(fullPath)) {
      return {
        src: `/image/${fileName}`,
        isCustom: true,
      };
    }
  }

  return {
    src: FALLBACK_PLACEHOLDER,
    isCustom: false,
  };
}

export interface PartnerLogoItem {
  id: string;
  label: string;
  initials: string;
  src: string | null;
}

const PARTNER_LOGOS: Array<{ id: string; label: string; initials: string }> = [
  { id: 'desa-pakuan', label: 'Pemerintah Desa Pakuan', initials: 'DP' },
  { id: 'kkn-94-undikma', label: 'KKN 94 UNDIKMA 2026', initials: 'KKN' },
  { id: 'balai-tahura-nuraksa', label: 'Balai Taman Hutan Raya Nuraksa', initials: 'BTH' },
];

/**
 * Mencari file logo mitra pada `public/images/logos/<id>.(png|jpg|jpeg|webp|svg)`.
 */
export function resolveFooterPartnerLogos(): PartnerLogoItem[] {
  const logosDir = path.join(process.cwd(), 'public', 'images', 'logos');

  return PARTNER_LOGOS.map((partner) => {
    for (const ext of LOGO_EXTENSIONS) {
      const fileName = `${partner.id}${ext}`;
      const fullPath = path.join(logosDir, fileName);
      if (fs.existsSync(fullPath)) {
        return {
          ...partner,
          src: `/images/logos/${fileName}`,
        };
      }
    }
    return {
      ...partner,
      src: null,
    };
  });
}
