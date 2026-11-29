import type { Metadata } from 'next';
import { CashPaymentClient } from '@/components/admin/CashPaymentClient';

export const metadata: Metadata = {
  title: 'Pembayaran Tunai dan Transaksi Admin Tahura Nuraksa',
};

export default async function AdminTransaksiPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const params = await searchParams;
  const initialCode = params?.code ? String(params.code).trim().toUpperCase() : '';
  return <CashPaymentClient initialCode={initialCode} />;
}
