import type { Metadata } from 'next';
import { TicketManagementClient } from '@/components/admin/TicketManagementClient';
import { getAuthenticatedAdmin } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Manajemen Booking Tiket Admin Tahura Nuraksa',
};

export default async function AdminTicketManagementPage() {
  const auth = await getAuthenticatedAdmin();
  return <TicketManagementClient isSuperAdmin={auth?.admin.role === 'SUPER_ADMIN'} />;
}
