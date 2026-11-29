'use client';

import * as React from 'react';
import QRCode from 'qrcode';
import { Download, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface QrCodeDisplayProps {
  value: string;
  bookingCode: string;
  caption?: string;
  showDownload?: boolean;
}

export function QrCodeDisplay({
  value,
  bookingCode,
  caption = 'Identitas Pemesanan (Bukan Bukti Pembayaran)',
  showDownload = true,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = React.useState<string>('');
  const [qrError, setQrError] = React.useState<boolean>(false);

  React.useEffect(() => {
    let active = true;
    setQrError(false);

    QRCode.toDataURL(value, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#062B43',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setQrError(true);
      });

    return () => {
      active = false;
    };
  }, [value]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `QR-${bookingCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col items-center gap-gutter-sm rounded-xl bg-cream p-gutter-lg border border-light-outline-variant/60">
      <div className="w-44 h-44 rounded-lg bg-light-surface-container-low p-2 border border-light-outline-variant/50 flex items-center justify-center">
        {qrError ? (
          <div className="text-center text-error text-label-sm p-2">
            Gagal membuat QR Code
          </div>
        ) : dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Data URL QR Code lokal
          <img
            src={dataUrl}
            alt={`QR Code untuk booking ${bookingCode}`}
            width={176}
            height={176}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-text-gray">
            <QrCode className="w-8 h-8 animate-pulse" aria-hidden="true" />
            <span className="text-label-sm">Menyiapkan QR...</span>
          </div>
        )}
      </div>

      <span className="font-mono text-title-md text-deep-navy tabular-nums font-semibold">
        {bookingCode}
      </span>
      <span className="font-label text-label-sm text-text-gray text-center">{caption}</span>

      {showDownload && dataUrl && (
        <Button variant="primary" size="sm" onClick={handleDownload} className="no-print mt-1">
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Unduh QR Code</span>
        </Button>
      )}
    </div>
  );
}
