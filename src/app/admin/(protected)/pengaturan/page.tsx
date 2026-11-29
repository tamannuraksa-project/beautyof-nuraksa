import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { SystemSettingsClient } from '@/components/admin/SystemSettingsClient';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Pengaturan Sistem Super Admin Tahura Nuraksa',
};

export default async function AdminSettingsPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth || auth.admin.role !== 'SUPER_ADMIN') {
    redirect('/admin/dashboard');
  }
  return <SystemSettingsClient />;
}
