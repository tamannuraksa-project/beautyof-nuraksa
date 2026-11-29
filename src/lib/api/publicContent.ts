import { unstable_cache } from 'next/cache';
import { callAppsScript } from '@/lib/api/appsScriptClient';
import type { WebsiteContentData } from '@/types';

const FALLBACK_WEBSITE_CONTENT: WebsiteContentData = {
  pricing: {
    domestik: 5000,
    mancanegara: 25000,
    camping_per_area_malam: 10000,
  },
  capacity_status: {
    camping_configured: false,
    kapasitas_camping_default: null,
    daily_ticket_limit_configured: false,
    kapasitas_kunjungan_harian: null,
  },
  content: {
    nama_destinasi: 'Tahura Nuraksa',
    deskripsi_singkat:
      'Destinasi wisata alam di Lombok Barat, Nusa Tenggara Barat, yang menyediakan kunjungan wisata dan lahan area berkemah.',
    tentang_profil: '',
    alamat_lengkap: '',
    koordinat_lat: '',
    koordinat_lng: '',
    nomor_whatsapp: '',
    email_resmi: '',
    jam_operasional: '',
    hero_image_url: '',
    kebijakan_pemesanan:
      'Pemesanan tiket dan reservasi lahan kemah dilakukan secara online. Kode booking dan QR Code berfungsi sebagai identitas pemesanan.',
    kebijakan_pembayaran:
      'Pembayaran dilakukan secara tunai langsung di lokasi Tahura Nuraksa kepada petugas. Tidak tersedia pembayaran online, transfer bank, atau QRIS.',
    kebijakan_pembatalan: '',
    kebijakan_camping:
      'Pengelola hanya menyediakan lahan camping. Pengunjung wajib membawa tenda dan perlengkapan camping masing-masing.',
    kebijakan_privasi: '',
  },
  fasilitas_terverifikasi: [],
  gallery: [],
  timezone: 'Asia/Makassar',
};

function normalizeDestinationName(rawName: string | undefined): string {
  const cleaned = String(rawName || '').trim();
  if (!cleaned || /^taman\s+nuraksa$/i.test(cleaned)) {
    return 'Tahura Nuraksa';
  }
  return cleaned;
}

const fetchWebsiteContentCached = unstable_cache(
  async (): Promise<WebsiteContentData> => {
    const res = await callAppsScript<WebsiteContentData>('getWebsiteContent', {});
    if (res.success && res.data) {
      return {
        ...res.data,
        content: {
          ...res.data.content,
          nama_destinasi: normalizeDestinationName(res.data.content?.nama_destinasi),
        },
      };
    }
    throw new Error(res.message || 'Gagal mengambil konten publik.');
  },
  ['tahura-nuraksa-website-content'],
  { revalidate: 60, tags: ['website-content'] }
);

export async function getPublicWebsiteContent(): Promise<WebsiteContentData> {
  try {
    return await fetchWebsiteContentCached();
  } catch {
    return FALLBACK_WEBSITE_CONTENT;
  }
}
