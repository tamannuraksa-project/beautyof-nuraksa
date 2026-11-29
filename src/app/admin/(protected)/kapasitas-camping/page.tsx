import type { Metadata } from 'next';
import { CampingCapacityClient } from '@/components/admin/CampingCapacityClient';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Kapasitas Camping Admin Tahura Nuraksa',
};

export default async function AdminCampingCapacityPage() {
  const auth = await getAuthenticatedAdmin();
  return <CampingCapacityClient isSuperAdmin={auth?.admin.role === 'SUPER_ADMIN'} />;
}
