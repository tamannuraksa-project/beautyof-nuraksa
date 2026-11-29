'use client';

import * as React from 'react';
import { RefreshCw, Search, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/FormField';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { formatWitaDateTimeLabel } from '@/lib/formatting';
import type { ApiResponse, PaginatedResult, VisitorSummaryItem } from '@/types';

export function VisitorDirectoryClient({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [search, setSearch] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [data, setData] = React.useState<PaginatedResult<VisitorSummaryItem> | null>(null);

  const loadVisitors = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const qs = new URLSearchParams({ page: String(page), limit: '20' });
      if (search.trim()) qs.set('search', search.trim());
      const res = await fetch(`/api/admin/visitors?${qs.toString()}`);
      const json = (await res.json()) as ApiResponse<PaginatedResult<VisitorSummaryItem>>;
      if (!res.ok || !json.success || !json.data) {
        setErrorMsg(json.message || 'Gagal memuat direktori pengunjung.');
        return;
      }
      setData(json.data);
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  React.useEffect(() => {
    void loadVisitors();
  }, [loadVisitors]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
            Direktori Pengunjung
          </h1>
          <p className="font-body text-body-sm text-text-gray mt-1">
            {isSuperAdmin
              ? 'Daftar pemesan, kontak lengkap, riwayat booking, dan kunjungan aktual.'
              : 'Data kontak disamarkan untuk peran ADMIN demi perlindungan privasi pengunjung.'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadVisitors()}>
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Segarkan</span>
        </Button>
      </div>

      <Card variant="white" className="p-gutter-lg">
        <div className="max-w-md flex gap-2 items-end">
          <div className="flex-1">
            <InputField
              id="vis-search"
              label="Cari Pengunjung"
              placeholder="Nama, nomor WhatsApp, atau ID"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Button variant="secondary" onClick={() => void loadVisitors()}>
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Cari</span>
          </Button>
        </div>
      </Card>

      {loading && <LoadingSkeleton rows={5} />}
      {!loading && errorMsg && <ErrorState message={errorMsg} onRetry={() => void loadVisitors()} />}
      {!loading && !errorMsg && data && data.items.length === 0 && (
        <EmptyState
          title="Belum Ada Data Pengunjung"
          description="Data pengunjung akan otomatis tercatat ketika ada pemesanan tiket atau camping."
        />
      )}

      {!loading && !errorMsg && data && data.items.length > 0 && (
        <Card variant="white" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                  <th className="px-4 py-3">Pengunjung</th>
                  <th className="px-4 py-3">Kontak</th>
                  <th className="px-4 py-3">Booking Tiket</th>
                  <th className="px-4 py-3">Booking Camping</th>
                  <th className="px-4 py-3">Kunjungan Aktual</th>
                  <th className="px-4 py-3">Aktivitas Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {data.items.map((v) => (
                  <tr key={v.pengunjung_id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                      <span className="font-semibold text-deep-navy flex items-center gap-2">
                        <Users className="w-4 h-4 text-forest-green" aria-hidden="true" />
                        {v.nama}
                      </span>
                      <span className="font-mono text-label-sm text-text-gray">
                        {v.pengunjung_id}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono block">{v.nomor_whatsapp}</span>
                      {v.email && <span className="text-label-sm text-text-gray">{v.email}</span>}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{v.total_booking_tiket}</td>
                    <td className="px-4 py-3 tabular-nums">{v.total_booking_camping}</td>
                    <td className="px-4 py-3 tabular-nums font-semibold text-forest-green">
                      {v.total_kunjungan_aktual}
                    </td>
                    <td className="px-4 py-3 font-mono text-label-sm text-text-gray">
                      {formatWitaDateTimeLabel(v.last_activity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-light-outline-variant/40 flex items-center justify-between text-body-sm">
            <span className="text-text-gray">
              Halaman {data.pagination.page} dari {data.pagination.total_pages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.pagination.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
