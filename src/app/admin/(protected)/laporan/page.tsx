import type { Metadata } from 'next';
import { ReportsClient } from '@/components/admin/ReportsClient';
import { getPublicWebsiteContent } from '@/lib/api/publicContent';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Laporan dan Ekspor Excel Admin Tahura Nuraksa',
};

export default async function AdminReportsPage() {
  const [auth, siteData] = await Promise.all([
    getAuthenticatedAdmin(),
    getPublicWebsiteContent(),
  ]);
  const isSuperAdmin = auth?.admin.role === 'SUPER_ADMIN';
  return <ReportsClient isSuperAdmin={isSuperAdmin} pricing={siteData.pricing} />;
}
