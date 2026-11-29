import Link from 'next/link';
import { ExternalLink, MapPin } from 'lucide-react';

function normalizeCoordinate(raw: string): number | null {
  const cleaned = String(raw || '')
    .replace(/^'+/, '')
    .trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function GoogleMapEmbed({
  lat,
  lng,
  placeName = 'Tahura Nuraksa',
  minHeightClass = 'min-h-[360px]',
  showInfoLink = false,
}: {
  lat: string;
  lng: string;
  placeName?: string;
  minHeightClass?: string;
  showInfoLink?: boolean;
}) {
  const latNum = normalizeCoordinate(lat);
  const lngNum = normalizeCoordinate(lng);
  const isValid =
    latNum !== null &&
    lngNum !== null &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180;

  if (!isValid) {
    return (
      <div
        className={`w-full h-full ${minHeightClass} rounded-xl bg-soft-gray border border-light-outline-variant/60 flex flex-col items-center justify-center p-gutter-xl text-center gap-gutter-md`}
      >
        <div className="w-16 h-16 rounded-full bg-forest-green/10 text-forest-green flex items-center justify-center">
          <MapPin className="w-8 h-8" aria-hidden="true" />
        </div>
        <h3 className="font-headline text-title-lg text-deep-navy">Peta Lokasi</h3>
        <p className="font-body text-body-sm text-text-gray max-w-md text-pretty">
          Koordinat GPS resmi belum ditetapkan atau formatnya belum valid. Peta interaktif Google
          Maps akan tampil otomatis setelah Super Admin mengisi Latitude dan Longitude di menu
          Pengaturan.
        </p>
        {showInfoLink && (
          <Link
            href="/informasi"
            className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-forest-green text-forest-green px-gutter-lg py-2 font-label text-label-lg hover:bg-forest-green hover:text-on-forest-green transition-colors"
          >
            Lihat Informasi Wisata
          </Link>
        )}
      </div>
    );
  }

  const coordsPair = `${latNum},${lngNum}`;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(coordsPair)}&hl=id&z=15&output=embed`;
  const directMapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(coordsPair)}`;

  return (
    <div className="w-full h-full rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 overflow-hidden shadow-sm flex flex-col">
      <div className={`relative w-full flex-1 ${minHeightClass} bg-soft-gray`}>
        <iframe
          title={`Peta Google Maps ${placeName}`}
          src={embedUrl}
          width={800}
          height={450}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-full min-h-[320px] border-0"
          allowFullScreen
        />
      </div>
      <div className="p-gutter-md bg-cream border-t border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-2 text-body-sm text-deep-navy">
          <MapPin className="w-4 h-4 text-forest-green shrink-0" aria-hidden="true" />
          <span className="font-mono text-label-sm tabular-nums">{coordsPair}</span>
        </div>
        <a
          href={directMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-full bg-forest-green text-on-forest-green px-4 py-1.5 font-label text-label-sm hover:bg-dark-forest transition-colors"
        >
          <span>Buka di Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
