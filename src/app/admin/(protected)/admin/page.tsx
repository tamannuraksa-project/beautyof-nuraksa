import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminUsersClient } from '@/components/admin/AdminUsersClient';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Manajemen Admin Super Admin Tahura Nuraksa',
};

export default async function AdminUsersPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth || auth.admin.role !== 'SUPER_ADMIN') {
    redirect('/admin/dashboard');
  }
  return <AdminUsersClient currentAdminId={auth.admin.admin_id} />;
}
