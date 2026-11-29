'use client';

import { CheckCircle2, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { StatusBadge } from '@/components/ui/Badge';
import { formatRupiah, formatWitaDateTimeLabel } from '@/lib/formatting';

export interface ReceiptData {
  transaksi_id: string;
  pembayaran_id: string;
  booking_code: string;
  jenis_booking: 'TIKET' | 'CAMPING';
  nama_pemesan?: string;
  total_tagihan: number;
  uang_diterima: number;
  uang_kembalian: number;
  metode_pembayaran: string;
  status_pembayaran: string;
  petugas_nama: string;
  waktu_pembayaran: string;
  catatan?: string;
}

export function CashPaymentReceiptModal({
  receipt,
  onClose,
}: {
  receipt: ReceiptData | null;
  onClose: () => void;
}) {
  return (
    <Modal
      open={Boolean(receipt)}
      onClose={onClose}
      title="Bukti Pembayaran Tunai Tahura Nuraksa"
      maxWidthClass="max-w-md"
    >
      {receipt && (
        <div className="space-y-gutter-md">
          <div className="rounded-xl bg-forest-green text-on-forest-green p-gutter-md text-center space-y-1">
            <CheckCircle2 className="w-8 h-8 text-golden-yellow mx-auto" aria-hidden="true" />
            <p className="font-headline text-title-lg">TAHURA NURAKSA</p>
            <p className="font-label text-label-sm text-sage-green">
              Lombok Barat, NTB | Bukti Pembayaran Tunai Resmi
            </p>
          </div>

          <dl className="divide-y divide-light-outline-variant/40 text-body-sm">
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">ID Transaksi</dt>
              <dd className="font-mono text-deep-navy">{receipt.transaksi_id}</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">ID Pembayaran</dt>
              <dd className="font-mono text-deep-navy">{receipt.pembayaran_id}</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Kode Booking</dt>
              <dd className="font-mono font-semibold text-deep-navy">{receipt.booking_code}</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Jenis Layanan</dt>
              <dd className="font-medium">
                {receipt.jenis_booking === 'TIKET'
                  ? 'Tiket Masuk Wisata'
                  : 'Reservasi Lahan Kemah'}
              </dd>
            </div>
            {receipt.nama_pemesan && (
              <div className="py-2 flex justify-between gap-2">
                <dt className="text-text-gray">Nama Pemesan</dt>
                <dd className="font-medium">{receipt.nama_pemesan}</dd>
              </div>
            )}
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Waktu Transaksi (WITA)</dt>
              <dd className="tabular-nums">{formatWitaDateTimeLabel(receipt.waktu_pembayaran)}</dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Metode / Status</dt>
              <dd className="flex items-center gap-2">
                <span className="font-label text-label-sm">{receipt.metode_pembayaran}</span>
                <StatusBadge status={receipt.status_pembayaran} />
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Total Tagihan</dt>
              <dd className="font-mono font-semibold tabular-nums">
                {formatRupiah(receipt.total_tagihan)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Uang Tunai Diterima</dt>
              <dd className="font-mono tabular-nums">{formatRupiah(receipt.uang_diterima)}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="font-semibold text-deep-navy">Uang Kembalian</dt>
              <dd className="font-headline text-title-md text-forest-green tabular-nums">
                {formatRupiah(receipt.uang_kembalian)}
              </dd>
            </div>
            <div className="py-2 flex justify-between gap-2">
              <dt className="text-text-gray">Petugas Penerima</dt>
              <dd className="font-medium">{receipt.petugas_nama}</dd>
            </div>
            {receipt.catatan && (
              <div className="py-2">
                <dt className="text-text-gray">Catatan</dt>
                <dd className="mt-0.5 text-deep-navy">{receipt.catatan}</dd>
              </div>
            )}
          </dl>

          <div className="flex justify-end gap-2 pt-2 no-print">
            <Button variant="ghost" onClick={onClose}>
              Tutup
            </Button>
            <Button variant="primary" onClick={() => window.print()}>
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Cetak Bukti Pembayaran</span>
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
