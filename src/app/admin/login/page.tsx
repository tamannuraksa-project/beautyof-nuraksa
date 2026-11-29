import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminLoginClient } from '@/components/admin/AdminLoginClient';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Login Admin Tahura Nuraksa',
  description: 'Portal masuk petugas dan Super Admin sistem informasi wisata Tahura Nuraksa.',
};

export default async function AdminLoginPage() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth) {
      redirect('/admin/dashboard');
    }
  } catch {
    // Jika secret belum dikonfigurasi, tetap tampilkan halaman login agar tidak crash
  }

  return <AdminLoginClient />;
}
