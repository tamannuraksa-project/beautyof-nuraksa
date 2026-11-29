'use client';

import * as React from 'react';
import {
  buildYouTubeBackgroundEmbedUrl,
  extractYouTubeVideoId,
  getHeroMediaKind,
} from '@/lib/media/imageUrl';

const HERO_FALLBACK_SRC = '/images/hero-placeholder.svg';
const HERO_FALLBACK_ALT =
  'Placeholder visual utama Tahura Nuraksa, media resmi akan ditampilkan setelah URL dapat diakses publik';

/**
 * Merender media latar Hero berupa foto, video MP4/WebM auto-loop, atau video YouTube auto-loop
 * dengan fallback aman ke placeholder apabila URL gagal dimuat.
 */
export function HeroBackgroundImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    setHasError(false);
  }, [src]);

  const mediaKind = getHeroMediaKind(src);
  const youtubeId = mediaKind === 'youtube' ? extractYouTubeVideoId(src) : null;

  if (!hasError && mediaKind === 'video' && src) {
    return (
      <video
        key={src}
        src={src}
        poster={HERO_FALLBACK_SRC}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover object-center"
      />
    );
  }

  if (!hasError && mediaKind === 'youtube' && youtubeId) {
    return (
      <div className="relative w-full h-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- Latar fallback selama iframe YouTube memuat */}
        <img
          src={HERO_FALLBACK_SRC}
          alt={HERO_FALLBACK_ALT}
          width={1600}
          height={900}
          className="w-full h-full object-cover object-center"
        />
        <iframe
          key={youtubeId}
          src={buildYouTubeBackgroundEmbedUrl(youtubeId)}
          title="Video latar Tahura Nuraksa"
          allow="autoplay; encrypted-media; picture-in-picture"
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full h-[56.25vw] min-h-full border-0"
        />
      </div>
    );
  }

  const effectiveSrc = !src || hasError ? HERO_FALLBACK_SRC : src;
  const effectiveAlt = !src || hasError ? HERO_FALLBACK_ALT : alt;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- Hero <img> dengan fetchPriority=high untuk LCP
    <img
      src={effectiveSrc}
      alt={effectiveAlt}
      width={1600}
      height={900}
      fetchPriority="high"
      referrerPolicy="no-referrer"
      onError={() => {
        if (effectiveSrc !== HERO_FALLBACK_SRC) {
          setHasError(true);
        }
      }}
      className="w-full h-full object-cover object-center"
    />
  );
}
