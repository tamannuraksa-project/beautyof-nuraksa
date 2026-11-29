export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return 'Rp' + new Intl.NumberFormat('id-ID').format(safe);
}

export function todayWitaDate(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Makassar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const ms = Date.UTC(parts[0], parts[1] - 1, parts[2]) + days * 86400000;
  return new Date(ms).toISOString().slice(0, 10);
}

export function formatWitaDateLabel(dateStr: string): string {
  if (!dateStr) return '-';
  const clean = dateStr.slice(0, 10);
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return dateStr;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 4, 0, 0));
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatWitaDateTimeLabel(isoStr: string): string {
  if (!isoStr) return '-';
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return isoStr;
  return (
    new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Makassar',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date) + ' WITA'
  );
}

export function calculateNightsCount(checkinDate: string, checkoutDate: string): number {
  if (!checkinDate || !checkoutDate || checkoutDate <= checkinDate) return 0;
  const [y1, m1, d1] = checkinDate.split('-').map(Number);
  const [y2, m2, d2] = checkoutDate.split('-').map(Number);
  const start = Date.UTC(y1, m1 - 1, d1);
  const end = Date.UTC(y2, m2 - 1, d2);
  return Math.max(0, Math.round((end - start) / 86400000));
}
