import type { Metadata, Viewport } from 'next';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/fira-code/500.css';
import '@fontsource/fira-code/600.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tahura Nuraksa, Sistem Informasi Wisata Lombok Barat',
  description:
    'Portal informasi wisata alam Tahura Nuraksa, pemesanan tiket masuk online, dan reservasi lahan kemah dengan pembayaran tunai di lokasi.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-cream text-on-cream font-body antialiased selection:bg-golden-yellow selection:text-on-golden-yellow">
        {children}
      </body>
    </html>
  );
}
