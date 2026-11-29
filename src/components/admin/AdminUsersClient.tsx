'use client';

import * as React from 'react';
import { ShieldCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { InputField } from '@/components/ui/FormField';
import { AlertBanner, EmptyState, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { formatWitaDateTimeLabel } from '@/lib/formatting';
import type { ActivityLogItem, AdminUser, ApiResponse, PaginatedResult } from '@/types';

export function AdminUsersClient({ currentAdminId }: { currentAdminId: string }) {
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [feedback, setFeedback] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [admins, setAdmins] = React.useState<AdminUser[]>([]);
  const [logs, setLogs] = React.useState<ActivityLogItem[]>([]);

  const [nama, setNama] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState<'ADMIN' | 'SUPER_ADMIN'>('ADMIN');
  const [saving, setSaving] = React.useState(false);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [usersRes, logsRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/logs?limit=25'),
      ]);
      const usersJson = (await usersRes.json()) as ApiResponse<AdminUser[]>;
      const logsJson = (await logsRes.json()) as ApiResponse<PaginatedResult<ActivityLogItem>>;

      if (!usersRes.ok || !usersJson.success || !usersJson.data) {
        setErrorMsg(usersJson.message || 'Gagal memuat daftar admin.');
        return;
      }
      setAdmins(usersJson.data);
      if (logsRes.ok && logsJson.success && logsJson.data) {
        setLogs(logsJson.data.items);
      }
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, username, password, role }),
      });
      const json = (await res.json()) as ApiResponse<AdminUser>;
      if (!res.ok || !json.success) {
        setFeedback({ tone: 'error', text: json.message || 'Gagal membuat admin.' });
        return;
      }
      setNama('');
      setUsername('');
      setPassword('');
      setFeedback({ tone: 'success', text: `Akun ${json.data?.username} berhasil dibuat.` });
      void loadData();
    } catch {
      setFeedback({ tone: 'error', text: 'Gagal menghubungi server.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (target: AdminUser) => {
    const nextStatus = target.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF';
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_id: target.admin_id, status: nextStatus }),
      });
      const json = (await res.json()) as ApiResponse<AdminUser>;
      if (!res.ok || !json.success) {
        setFeedback({ tone: 'error', text: json.message || 'Gagal mengubah status admin.' });
        return;
      }
      setFeedback({
        tone: 'success',
        text: `Status akun @${target.username} diubah menjadi ${nextStatus}.`,
      });
      void loadData();
    } catch {
      setFeedback({ tone: 'error', text: 'Gagal mengubah status admin.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={5} />;
  if (errorMsg) return <ErrorState message={errorMsg} onRetry={() => void loadData()} />;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
          Manajemen Admin dan Audit Log
        </h1>
        <p className="font-body text-body-sm text-text-gray mt-1">
          Kelola akun petugas loket (ADMIN) dan pengelola utama (SUPER_ADMIN) serta pantau jejak
          audit aktivitas sistem.
        </p>
      </div>

      {feedback && <AlertBanner tone={feedback.tone} message={feedback.text} />}

      <Card variant="white" className="p-gutter-xl space-y-gutter-md">
        <div className="flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-forest-green" aria-hidden="true" />
          <h2 className="font-headline text-title-lg text-deep-navy">Tambah Akun Admin</h2>
        </div>

        <form onSubmit={handleCreateAdmin} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
          <div className="md:col-span-3">
            <InputField
              id="adm-nama"
              label="Nama Lengkap"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
            />
          </div>
          <div className="md:col-span-3">
            <InputField
              id="adm-user"
              label="Username"
              required
              placeholder="huruf kecil / angka"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
            />
          </div>
          <div className="md:col-span-2">
            <InputField
              id="adm-pass"
              label="Password"
              type="password"
              required
              placeholder="Min. 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="md:col-span-2 flex flex-col gap-gutter-xs">
            <label htmlFor="adm-role" className="font-label text-label-lg text-deep-navy">
              Role
            </label>
            <select
              id="adm-role"
              value={role}
              onChange={(e) => setRole(e.target.value as 'ADMIN' | 'SUPER_ADMIN')}
              className="min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-md"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" fullWidth loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Card>

      <Card variant="white" className="overflow-hidden">
        <div className="p-gutter-lg border-b border-light-outline-variant/40 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-forest-green" aria-hidden="true" />
          <h2 className="font-headline text-title-lg text-deep-navy">Daftar Akun Pengelola</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="bg-soft-gray text-deep-navy font-label text-label-sm">
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Username</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Login Terakhir</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {admins.map((a) => (
                <tr key={a.admin_id}>
                  <td className="px-4 py-3 font-semibold">{a.nama}</td>
                  <td className="px-4 py-3 font-mono">@{a.username}</td>
                  <td className="px-4 py-3 font-label">{a.role}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-3 font-mono text-label-sm text-text-gray">
                    {a.last_login ? formatWitaDateTimeLabel(a.last_login) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {a.admin_id !== currentAdminId ? (
                      <Button
                        variant={a.status === 'AKTIF' ? 'outline' : 'secondary'}
                        size="sm"
                        loading={saving}
                        onClick={() => void handleToggleStatus(a)}
                      >
                        {a.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                    ) : (
                      <span className="font-label text-label-sm text-text-gray">Akun Aktif</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card variant="white" className="p-gutter-xl space-y-gutter-md">
        <h2 className="font-headline text-title-lg text-deep-navy">Log Aktivitas Sistem</h2>
        {logs.length === 0 ? (
          <EmptyState
            title="Belum Ada Log Aktivitas"
            description="Catatan audit log operasi penting akan tampil di sini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="border-b border-light-outline-variant/50 font-label text-label-sm text-text-gray">
                  <th className="py-2 pr-3">Waktu (WITA)</th>
                  <th className="py-2 pr-3">Admin</th>
                  <th className="py-2 pr-3">Modul / Aktivitas</th>
                  <th className="py-2 pr-3">Detail</th>
                  <th className="py-2">IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/30">
                {logs.map((l) => (
                  <tr key={l.log_id}>
                    <td className="py-2.5 pr-3 font-mono text-label-sm whitespace-nowrap">
                      {formatWitaDateTimeLabel(l.timestamp)}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-label-sm">{l.admin_id}</td>
                    <td className="py-2.5 pr-3">
                      <span className="font-label text-forest-green block">{l.aktivitas}</span>
                      <span className="text-label-sm text-text-gray">{l.modul}</span>
                    </td>
                    <td className="py-2.5 pr-3">{l.detail}</td>
                    <td className="py-2.5 font-mono text-label-sm text-text-gray">{l.ip_address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
