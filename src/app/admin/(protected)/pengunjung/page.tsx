import type { Metadata } from 'next';
import { VisitorDirectoryClient } from '@/components/admin/VisitorDirectoryClient';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Direktori Pengunjung Admin Tahura Nuraksa',
};

export default async function AdminVisitorsPage() {
  const auth = await getAuthenticatedAdmin();
  return <VisitorDirectoryClient isSuperAdmin={auth?.admin.role === 'SUPER_ADMIN'} />;
}
