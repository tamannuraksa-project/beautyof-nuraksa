import { SmoothScrollProvider } from '@/components/motion/SmoothScrollProvider';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteData = await getPublicWebsiteContent();

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen flex flex-col bg-cream text-on-cream">
        <PublicNavbar brandName={siteData.content.nama_destinasi || 'TAHURA NURAKSA'} />
        <div className="flex-1 flex flex-col">{children}</div>
        <PublicFooter data={siteData} />
      </div>
    </SmoothScrollProvider>
  );
}
