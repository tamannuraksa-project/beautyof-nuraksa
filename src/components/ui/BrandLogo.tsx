import Image from 'next/image';

/**
 * Logo resmi Tahura Nuraksa di dalam bingkai lingkaran terang agar tetap kontras
 * baik di atas navbar/footer gelap maupun latar terang.
 */
export function BrandLogo({ size = 40 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-white border border-golden-yellow/50 p-1 flex items-center justify-center overflow-hidden shrink-0 shadow-sm"
    >
      <Image
        src="/images/logo-tahura-nuraksa.png"
        alt="Logo Tahura Nuraksa"
        width={size}
        height={size}
        className="w-full h-full object-contain"
        priority
      />
    </div>
  );
}
