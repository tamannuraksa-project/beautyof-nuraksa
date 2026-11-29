import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/layout/AdminShell';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let auth = null;
  try {
    auth = await getAuthenticatedAdmin();
  } catch {
    auth = null;
  }

  if (!auth) {
    redirect('/admin/login');
  }

  return <AdminShell admin={auth.admin}>{children}</AdminShell>;
}
