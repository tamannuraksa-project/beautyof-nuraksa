export const SITE_TIMEZONE = 'Asia/Makassar';

export const PUBLIC_NAV_LINKS = [
  { label: 'Beranda', href: '/' },
  { label: 'Tentang', href: '/tentang' },
  { label: 'Informasi Wisata', href: '/informasi' },
  { label: 'Harga Tiket', href: '/harga' },
  { label: 'Camping Ground', href: '/camping' },
  { label: 'Galeri', href: '/galeri' },
  { label: 'Lokasi', href: '/lokasi' },
  { label: 'Cek Booking', href: '/cek-booking' },
] as const;

export const ADMIN_NAV_LINKS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: 'LayoutDashboard', superAdminOnly: false },
  { label: 'Booking Tiket', href: '/admin/booking-tiket', icon: 'Ticket', superAdminOnly: false },
  { label: 'Reservasi Camping', href: '/admin/reservasi-camping', icon: 'Tent', superAdminOnly: false },
  { label: 'Kapasitas Camping', href: '/admin/kapasitas-camping', icon: 'CalendarDays', superAdminOnly: false },
  { label: 'Scan QR Code', href: '/admin/scan-qr', icon: 'QrCode', superAdminOnly: false },
  { label: 'Transaksi Tunai', href: '/admin/transaksi', icon: 'Banknote', superAdminOnly: false },
  { label: 'Pengunjung', href: '/admin/pengunjung', icon: 'Users', superAdminOnly: false },
  { label: 'Laporan', href: '/admin/laporan', icon: 'BarChart3', superAdminOnly: false },
  { label: 'Pengaturan', href: '/admin/pengaturan', icon: 'Settings', superAdminOnly: true },
  { label: 'Manajemen Admin', href: '/admin/admin', icon: 'ShieldCheck', superAdminOnly: true },
] as const;

export const STATUS_META: Record<
  string,
  { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' | 'info' }
> = {
  LUNAS: { label: 'Lunas', tone: 'success' },
  BELUM_BAYAR: { label: 'Belum Bayar', tone: 'warning' },
  MENUNGGU_KEDATANGAN: { label: 'Menunggu Kedatangan', tone: 'info' },
  CHECKED_IN: { label: 'Sudah Check-in', tone: 'success' },
  DIKONFIRMASI_TIBA: { label: 'Tiba di Lokasi', tone: 'success' },
  SELESAI: { label: 'Selesai', tone: 'neutral' },
  KEDALUWARSA: { label: 'Kedaluwarsa', tone: 'neutral' },
  DIBATALKAN: { label: 'Dibatalkan', tone: 'danger' },
  AKTIF: { label: 'Aktif', tone: 'success' },
  NONAKTIF: { label: 'Nonaktif', tone: 'danger' },
};
