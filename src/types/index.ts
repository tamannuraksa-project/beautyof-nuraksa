export type AdminRole = 'SUPER_ADMIN' | 'ADMIN';
export type AdminStatus = 'AKTIF' | 'NONAKTIF';

export type BookingPaymentStatus = 'BELUM_BAYAR' | 'LUNAS' | 'DIBATALKAN';
export type TicketBookingStatus = 'MENUNGGU_KEDATANGAN' | 'CHECKED_IN' | 'KEDALUWARSA' | 'DIBATALKAN';
export type CampingBookingStatus =
  | 'MENUNGGU_KEDATANGAN'
  | 'DIKONFIRMASI_TIBA'
  | 'SELESAI'
  | 'KEDALUWARSA'
  | 'DIBATALKAN';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  error_code: string | null;
}

export interface AdminUser {
  admin_id: string;
  nama: string;
  username: string;
  role: AdminRole;
  status: AdminStatus;
  created_at?: string;
  updated_at?: string;
  last_login?: string;
}

export interface GalleryItem {
  galeri_id: string;
  judul: string;
  deskripsi: string;
  image_url: string;
  urutan: number;
  status: 'AKTIF' | 'NONAKTIF';
  created_at: string;
}

export interface WebsiteContentData {
  pricing: {
    domestik: number;
    mancanegara: number;
    camping_per_area_malam: number;
  };
  capacity_status: {
    camping_configured: boolean;
    kapasitas_camping_default: number | null;
    daily_ticket_limit_configured: boolean;
    kapasitas_kunjungan_harian: number | null;
  };
  content: {
    nama_destinasi: string;
    deskripsi_singkat: string;
    tentang_profil: string;
    alamat_lengkap: string;
    koordinat_lat: string;
    koordinat_lng: string;
    nomor_whatsapp: string;
    email_resmi: string;
    jam_operasional: string;
    hero_image_url: string;
    kebijakan_pemesanan: string;
    kebijakan_pembayaran: string;
    kebijakan_pembatalan: string;
    kebijakan_camping: string;
    kebijakan_privasi: string;
    [key: string]: string;
  };
  fasilitas_terverifikasi: string[];
  gallery: GalleryItem[];
  timezone: string;
}

export interface TicketBookingDto {
  booking_id: string;
  booking_code: string;
  pengunjung_id: string;
  nama_pemesan: string;
  nomor_whatsapp: string;
  email: string;
  tanggal_kunjungan: string;
  jumlah_domestik: number;
  jumlah_mancanegara: number;
  total_pengunjung: number;
  harga_domestik_snapshot: number;
  harga_mancanegara_snapshot: number;
  total_biaya: number;
  status_booking: TicketBookingStatus;
  status_pembayaran: BookingPaymentStatus;
  created_at: string;
  expires_at: string;
  checked_in_at: string;
  checked_in_by: string;
  catatan: string;
  qr_verified?: boolean | null;
}

export interface TicketBookingCreatedResult {
  booking: TicketBookingDto;
  qr_payload: string;
  payment_instruction: string;
}

export interface CampingBookingDto {
  camping_booking_id: string;
  camping_booking_code: string;
  pengunjung_id: string;
  nama_pemesan: string;
  nomor_whatsapp: string;
  email: string;
  tanggal_checkin: string;
  tanggal_checkout: string;
  jumlah_malam: number;
  jumlah_area: number;
  harga_per_area_snapshot: number;
  total_biaya: number;
  status_booking: CampingBookingStatus;
  status_pembayaran: BookingPaymentStatus;
  created_at: string;
  expires_at: string;
  confirmed_at: string;
  confirmed_by: string;
  catatan: string;
  qr_verified?: boolean | null;
}

export interface CampingBookingCreatedResult {
  booking: CampingBookingDto;
  qr_payload: string;
  tent_notice: string;
  payment_instruction: string;
}

export interface CampingAvailabilityNight {
  tanggal: string;
  kapasitas_total: number;
  ditahan: number;
  dikonfirmasi: number;
  tersedia: number;
  ditutup: boolean;
}

export interface CampingAvailabilityResult {
  configured: boolean;
  available: boolean;
  tanggal_checkin?: string;
  tanggal_checkout?: string;
  jumlah_malam?: number;
  jumlah_area_diminta?: number;
  min_area_tersedia?: number;
  harga_per_area_per_malam: number;
  estimasi_total_biaya?: number;
  closed_dates?: string[];
  closed_reason?: string;
  nights?: CampingAvailabilityNight[];
  message: string;
}

export interface CampingCalendarDay {
  tanggal: string;
  kapasitas_total: number;
  ditahan: number;
  dikonfirmasi: number;
  terpesan: number;
  tersedia: number;
  ditutup: boolean;
  alasan_penutupan: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface TransactionItem {
  transaksi_id: string;
  pembayaran_id: string;
  booking_id: string;
  jenis_booking: 'TIKET' | 'CAMPING';
  booking_code: string;
  tanggal_transaksi: string;
  total_tagihan: number;
  uang_diterima: number;
  uang_kembalian: number;
  metode_pembayaran: 'TUNAI';
  status_transaksi: string;
  petugas_id: string;
  petugas_nama: string;
  waktu_pembayaran: string;
  catatan: string;
}

export interface CashPaymentConfirmationResult {
  transaksi: {
    transaksi_id: string;
    booking_id: string;
    jenis_booking: 'TIKET' | 'CAMPING';
    booking_code: string;
    tanggal_transaksi: string;
    total_tagihan: number;
    metode_pembayaran: 'TUNAI';
    status_transaksi: string;
    petugas_id: string;
    created_at: string;
  };
  pembayaran: {
    pembayaran_id: string;
    transaksi_id: string;
    booking_code: string;
    total_tagihan: number;
    uang_diterima: number;
    uang_kembalian: number;
    metode_pembayaran: 'TUNAI';
    status_pembayaran: string;
    diterima_oleh: string;
    waktu_pembayaran: string;
    catatan: string;
  };
  petugas_nama: string;
  nama_pemesan: string;
  booking_detail: TicketBookingDto | CampingBookingDto;
}

export interface PeriodStatisticItem {
  periode: string;
  jumlah_booking_tiket: number;
  jumlah_booking_camping: number;
  pengunjung_checkin_domestik: number;
  pengunjung_checkin_mancanegara: number;
  total_pengunjung_checkin: number;
  pendapatan_tiket_lunas: number;
  pendapatan_camping_lunas: number;
  total_pendapatan_lunas: number;
}

export interface DashboardStatistics {
  filter: { date_from: string; date_to: string };
  summary: {
    total_booking_tiket: number;
    total_booking_camping: number;
    total_pengunjung_checkin: number;
    checkin_domestik: number;
    checkin_mancanegara: number;
    pendapatan_tiket: number;
    pendapatan_camping: number;
    total_pendapatan: number;
    booking_belum_bayar: number;
    booking_lunas: number;
    booking_kedaluwarsa: number;
    reservasi_camping_aktif: number;
  };
  daily_series: PeriodStatisticItem[];
  recent_bookings: Array<{
    jenis: 'TIKET' | 'CAMPING';
    kode: string;
    nama_pemesan: string;
    nomor_whatsapp: string;
    tanggal: string;
    total_biaya: number;
    status_booking: string;
    status_pembayaran: string;
    created_at: string;
  }>;
  recent_activities: Array<{
    log_id: string;
    admin_id: string;
    aktivitas: string;
    modul: string;
    detail: string;
    timestamp: string;
  }>;
}

export interface VisitorSummaryItem {
  pengunjung_id: string;
  nama: string;
  nomor_whatsapp: string;
  email: string;
  total_booking_tiket: number;
  total_booking_camping: number;
  total_kunjungan_aktual: number;
  created_at: string;
  last_activity: string;
}

export interface ActivityLogItem {
  log_id: string;
  admin_id: string;
  aktivitas: string;
  modul: string;
  data_id: string;
  detail: string;
  timestamp: string;
  ip_address: string;
}

export interface PeriodDetailItem {
  tanggal: string;
  tanggal_tampil: string;
  kode_transaksi: string;
  kode_booking: string;
  nama_pemesan: string;
  alamat: string;
  nomor_hp: string;
  jam_masuk: string;
  jenis_layanan: 'TIKET' | 'CAMPING';
  jumlah_domestik: number;
  jumlah_mancanegara: number;
  detail_jumlah: string;
  harga_satuan_label: string;
  total_harga_tiket: number;
  total_harga_camping: number;
  status_pembayaran: string;
  status_booking: string;
  created_at: string;
}
