'use client';

import * as React from 'react';
import { CalendarDays, Lock, RefreshCw, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/FormField';
import { AlertBanner, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { todayWitaDate } from '@/lib/formatting';
import type { ApiResponse, CampingCalendarDay } from '@/types';

interface CapacityPayload {
  configured: boolean;
  kapasitas_camping_default: number | null;
  calendar: CampingCalendarDay[];
}

export function CampingCapacityClient({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [startDate, setStartDate] = React.useState(() => todayWitaDate());
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [feedback, setFeedback] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [data, setData] = React.useState<CapacityPayload | null>(null);

  const [defaultCapInput, setDefaultCapInput] = React.useState('');
  const [dateCapTarget, setDateCapTarget] = React.useState('');
  const [dateCapVal, setDateCapVal] = React.useState('');
  const [closeDateTarget, setCloseDateTarget] = React.useState('');
  const [closeReason, setCloseReason] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const loadCapacity = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/admin/capacity?start_date=${encodeURIComponent(startDate)}&days=31`);
      const json = (await res.json()) as ApiResponse<CapacityPayload>;
      if (!res.ok || !json.success || !json.data) {
        setErrorMsg(json.message || 'Gagal memuat data kapasitas camping.');
        return;
      }
      setData(json.data);
      if (json.data.kapasitas_camping_default) {
        setDefaultCapInput(String(json.data.kapasitas_camping_default));
      }
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  }, [startDate]);

  React.useEffect(() => {
    void loadCapacity();
  }, [loadCapacity]);

  const postCapacityAction = async (body: Record<string, unknown>, successText: string) => {
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/capacity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as ApiResponse<unknown>;
      if (!res.ok || !json.success) {
        setFeedback({ tone: 'error', text: json.message || 'Gagal menyimpan kapasitas.' });
        return;
      }
      setFeedback({ tone: 'success', text: successText });
      void loadCapacity();
    } catch {
      setFeedback({ tone: 'error', text: 'Gagal menghubungi server.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
            Kapasitas dan Kalender Lahan Kemah
          </h1>
          <p className="font-body text-body-sm text-text-gray mt-1">
            Pantau kapasitas terpakai (ditahan vs dikonfirmasi lunas) dan kelola penutupan tanggal
            operasional.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            aria-label="Tanggal mulai kalender"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-body-sm"
          />
          <Button variant="outline" size="sm" onClick={() => void loadCapacity()}>
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Segarkan</span>
          </Button>
        </div>
      </div>

      {!isSuperAdmin && (
        <AlertBanner
          tone="info"
          message="Anda masuk sebagai ADMIN. Perubahan kapasitas total serta penutupan/pembukaan tanggal hanya dapat dilakukan oleh SUPER_ADMIN."
        />
      )}

      {feedback && <AlertBanner tone={feedback.tone} message={feedback.text} />}

      {isSuperAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md">
          <Card variant="white" className="p-gutter-lg space-y-gutter-sm">
            <h2 className="font-headline text-title-md text-deep-navy">Kapasitas Default / Malam</h2>
            <InputField
              id="cap-default"
              label="Jumlah Area Camping"
              type="number"
              min={1}
              max={5000}
              placeholder="Contoh: 30"
              value={defaultCapInput}
              onChange={(e) => setDefaultCapInput(e.target.value)}
            />
            <Button
              variant="primary"
              size="sm"
              fullWidth
              loading={saving}
              disabled={!defaultCapInput || Number(defaultCapInput) < 1}
              onClick={() =>
                void postCapacityAction(
                  { action: 'update_capacity', kapasitas_default: Number(defaultCapInput) },
                  `Kapasitas default diatur menjadi ${defaultCapInput} area per malam.`
                )
              }
            >
              Simpan Kapasitas Default
            </Button>
          </Card>

          <Card variant="white" className="p-gutter-lg space-y-gutter-sm">
            <h2 className="font-headline text-title-md text-deep-navy">Atur Kapasitas Tanggal</h2>
            <div className="grid grid-cols-2 gap-2">
              <InputField
                id="cap-date-target"
                label="Tanggal"
                type="date"
                value={dateCapTarget}
                onChange={(e) => setDateCapTarget(e.target.value)}
              />
              <InputField
                id="cap-date-val"
                label="Total Area"
                type="number"
                min={0}
                value={dateCapVal}
                onChange={(e) => setDateCapVal(e.target.value)}
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              loading={saving}
              disabled={!dateCapTarget || dateCapVal === ''}
              onClick={() =>
                void postCapacityAction(
                  {
                    action: 'update_capacity',
                    tanggal: dateCapTarget,
                    kapasitas_total: Number(dateCapVal),
                  },
                  `Kapasitas tanggal ${dateCapTarget} diubah ke ${dateCapVal} area.`
                )
              }
            >
              Terapkan ke Tanggal
            </Button>
          </Card>

          <Card variant="white" className="p-gutter-lg space-y-gutter-sm">
            <h2 className="font-headline text-title-md text-deep-navy">Tutup Tanggal Camping</h2>
            <InputField
              id="close-date-target"
              label="Tanggal Ditutup"
              type="date"
              value={closeDateTarget}
              onChange={(e) => setCloseDateTarget(e.target.value)}
            />
            <InputField
              id="close-date-reason"
              label="Alasan Penutupan"
              placeholder="Contoh: Pemeliharaan area"
              value={closeReason}
              onChange={(e) => setCloseReason(e.target.value)}
            />
            <Button
              variant="danger"
              size="sm"
              fullWidth
              loading={saving}
              disabled={!closeDateTarget}
              onClick={() =>
                void postCapacityAction(
                  {
                    action: 'close_date',
                    tanggal: closeDateTarget,
                    alasan_penutupan: closeReason,
                  },
                  `Reservasi camping tanggal ${closeDateTarget} ditutup.`
                )
              }
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Tutup Tanggal</span>
            </Button>
          </Card>
        </div>
      )}

      {loading && <LoadingSkeleton rows={4} />}
      {!loading && errorMsg && <ErrorState message={errorMsg} onRetry={() => void loadCapacity()} />}

      {!loading && !errorMsg && data && (
        <Card variant="white" className="p-gutter-xl space-y-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-forest-green" aria-hidden="true" />
              <h2 className="font-headline text-title-lg text-deep-navy">
                Kalender Ketersediaan (31 Hari)
              </h2>
            </div>
            <span className="font-label text-label-sm text-text-gray">
              Kapasitas Default:{' '}
              {data.configured && data.kapasitas_camping_default
                ? `${data.kapasitas_camping_default} area`
                : 'Belum Dikonfigurasi'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-gutter-sm">
            {data.calendar.map((day) => (
              <div
                key={day.tanggal}
                className={`rounded-xl p-3 border flex flex-col justify-between gap-2 ${
                  day.ditutup
                    ? 'bg-red-50 border-error/40'
                    : day.tersedia > 0
                      ? 'bg-cream border-light-outline-variant/60'
                      : 'bg-soft-gray border-light-outline-variant'
                }`}
              >
                <div>
                  <p className="font-mono text-label-sm font-semibold text-deep-navy">
                    {day.tanggal}
                  </p>
                  <p className="font-headline text-title-md text-forest-green mt-1 tabular-nums">
                    {day.ditutup ? 'DITUTUP' : `${day.tersedia} / ${day.kapasitas_total}`}
                  </p>
                  <p className="font-body text-label-sm text-text-gray mt-0.5 tabular-nums">
                    Ditahan: {day.ditahan} | Lunas: {day.dikonfirmasi}
                  </p>
                  {day.ditutup && day.alasan_penutupan && (
                    <p className="font-body text-label-sm text-error mt-1">{day.alasan_penutupan}</p>
                  )}
                </div>

                {isSuperAdmin && day.ditutup && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void postCapacityAction(
                        { action: 'reopen_date', tanggal: day.tanggal },
                        `Tanggal ${day.tanggal} dibuka kembali.`
                      )
                    }
                    className="min-h-[36px] rounded-lg bg-forest-green text-on-forest-green px-2 py-1 font-label text-label-sm inline-flex items-center justify-center gap-1 hover:bg-dark-forest"
                  >
                    <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
