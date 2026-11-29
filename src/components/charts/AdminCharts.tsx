'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PeriodStatisticItem } from '@/types';

export function VisitorPeriodChart({ data }: { data: PeriodStatisticItem[] }) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E9EEF0" />
          <XAxis dataKey="periode" tick={{ fill: '#062B43', fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: '#062B43', fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Bar
            dataKey="total_pengunjung_checkin"
            name="Pengunjung Check-in Aktual"
            fill="#174B38"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="jumlah_booking_tiket"
            name="Jumlah Booking Tiket"
            fill="#5E8769"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="jumlah_booking_camping"
            name="Reservasi Camping"
            fill="#FFC629"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RevenuePeriodChart({ data }: { data: PeriodStatisticItem[] }) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E9EEF0" />
          <XAxis dataKey="periode" tick={{ fill: '#062B43', fontSize: 12 }} />
          <YAxis tick={{ fill: '#062B43', fontSize: 12 }} />
          <Tooltip
            formatter={(val: number) =>
              `Rp${new Intl.NumberFormat('id-ID').format(Number(val) || 0)}`
            }
          />
          <Legend />
          <Bar
            dataKey="pendapatan_tiket_lunas"
            name="Pendapatan Tiket (LUNAS)"
            fill="#174B38"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="pendapatan_camping_lunas"
            name="Pendapatan Camping (LUNAS)"
            fill="#FFC629"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
