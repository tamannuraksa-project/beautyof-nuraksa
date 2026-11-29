import type { Metadata } from 'next';
import { CampingManagementClient } from '@/components/admin/CampingManagementClient';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Manajemen Reservasi Camping Admin Tahura Nuraksa',
};

export default async function AdminCampingManagementPage() {
  const auth = await getAuthenticatedAdmin();
  return <CampingManagementClient isSuperAdmin={auth?.admin.role === 'SUPER_ADMIN'} />;
}
