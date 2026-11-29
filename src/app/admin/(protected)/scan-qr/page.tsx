import type { Metadata } from 'next';
import { QrScannerClient } from '@/components/admin/QrScannerClient';

export const metadata: Metadata = {
  title: 'Scan QR Code Admin Tahura Nuraksa',
};

export default function AdminQrScannerPage() {
  return <QrScannerClient />;
}
