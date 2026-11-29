'use client';

import * as React from 'react';
import { ImagePlus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField, TextareaField } from '@/components/ui/FormField';
import { AlertBanner, ErrorState, LoadingSkeleton } from '@/components/ui/States';
import {
  buildYouTubeBackgroundEmbedUrl,
  extractYouTubeVideoId,
  getHeroMediaKind,
  isGoogleDriveFolderUrl,
  normalizeImageUrl,
} from '@/lib/media/imageUrl';
import type { ApiResponse, GalleryItem } from '@/types';

function LiveImagePreview({
  url,
  label,
  allowVideo = false,
}: {
  url: string;
  label: string;
  allowVideo?: boolean;
}) {
  const isFolder = isGoogleDriveFolderUrl(url);
  const normalized = normalizeImageUrl(url);
  const mediaKind = allowVideo ? getHeroMediaKind(normalized) : 'image';
  const youtubeId = mediaKind === 'youtube' ? extractYouTubeVideoId(normalized) : null;
  const [status, setStatus] = React.useState<'idle' | 'loaded' | 'error'>('idle');

  React.useEffect(() => {
    setStatus('idle');
  }, [normalized]);

  if (!normalized) return null;

  if (isFolder) {
    return (
      <div className="rounded-lg border border-error/40 bg-red-50 p-3 space-y-1">
        <span className="font-label text-label-sm text-error">Link Folder Google Drive Terdeteksi</span>
        <p className="font-body text-label-sm text-error">
          URL yang Anda masukkan adalah link <strong>folder</strong> Google Drive (<code>/drive/folders/...</code>), bukan link{' '}
          <strong>file foto</strong> (<code>/file/d/...</code>). Buka foldernya, klik kanan file foto yang diinginkan, pilih Bagikan (Siapa saja yang memiliki link - Pelihat), lalu salin link file tersebut.
        </p>
      </div>
    );
  }

  if (mediaKind === 'youtube' && youtubeId) {
    return (
      <div className="rounded-lg border border-light-outline-variant/60 bg-cream p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-deep-navy">Pratinjau {label}</span>
          <span className="font-label text-label-sm text-forest-green">Video YouTube (auto-loop bisu)</span>
        </div>
        <div className="aspect-video w-full max-h-56 overflow-hidden rounded-lg border border-light-outline-variant/40 bg-deep-navy">
          <iframe
            key={youtubeId}
            src={buildYouTubeBackgroundEmbedUrl(youtubeId)}
            title={`Pratinjau ${label}`}
            allow="autoplay; encrypted-media; picture-in-picture"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    );
  }

  if (mediaKind === 'video') {
    return (
      <div className="rounded-lg border border-light-outline-variant/60 bg-cream p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-deep-navy">Pratinjau {label}</span>
          {status === 'loaded' && (
            <span className="font-label text-label-sm text-forest-green">Video terbaca (auto-loop)</span>
          )}
          {status === 'error' && (
            <span className="font-label text-label-sm text-error">Video gagal dimuat</span>
          )}
        </div>
        {status !== 'error' ? (
          <video
            key={normalized}
            src={normalized}
            autoPlay
            loop
            muted
            playsInline
            controls
            onLoadedData={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className="w-full max-h-56 object-cover rounded-lg border border-light-outline-variant/40 bg-deep-navy"
          />
        ) : (
          <p className="font-body text-label-sm text-error">
            Video tidak dapat dimuat. Pastikan file <code>.mp4</code> atau <code>.webm</code> tersedia di URL tersebut (contoh: simpan di{' '}
            <code>public/videos/hero.mp4</code> lalu isi <code>/videos/hero.mp4</code>, atau gunakan URL CDN publik).
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-light-outline-variant/60 bg-cream p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-sm text-deep-navy">Pratinjau {label}</span>
        {status === 'loaded' && (
          <span className="font-label text-label-sm text-forest-green">Gambar terbaca</span>
        )}
        {status === 'error' && (
          <span className="font-label text-label-sm text-error">Gagal dimuat</span>
        )}
      </div>
      {status !== 'error' ? (
        // eslint-disable-next-line @next/next/no-img-element -- Pratinjau dinamis URL eksternal pada panel admin
        <img
          src={normalized}
          alt={`Pratinjau ${label}`}
          referrerPolicy="no-referrer"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className="w-full max-h-48 object-cover rounded-lg border border-light-outline-variant/40 bg-soft-gray"
        />
      ) : (
        <p className="font-body text-label-sm text-error">
          Gambar tidak dapat dimuat. Jika memakai Google Drive, pastikan yang disalin adalah link <strong>file foto</strong> (bukan folder) dan aksesnya sudah diubah menjadi{' '}
          <strong>Siapa saja yang memiliki link (Pelihat)</strong>.
        </p>
      )}
    </div>
  );
}

export function SystemSettingsClient() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [feedback, setFeedback] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [settingsMap, setSettingsMap] = React.useState<Record<string, string>>({});
  const [gallery, setGallery] = React.useState<GalleryItem[]>([]);

  const [newPhotoTitle, setNewPhotoTitle] = React.useState('');
  const [newPhotoDesc, setNewPhotoDesc] = React.useState('');
  const [newPhotoUrl, setNewPhotoUrl] = React.useState('');

  const loadAll = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [setRes, galRes] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/gallery'),
      ]);
      const setJson = (await setRes.json()) as ApiResponse<{ map: Record<string, string> }>;
      const galJson = (await galRes.json()) as ApiResponse<GalleryItem[]>;

      if (!setRes.ok || !setJson.success || !setJson.data) {
        setErrorMsg(setJson.message || 'Gagal memuat pengaturan sistem.');
        return;
      }
      setSettingsMap(setJson.data.map);
      if (galRes.ok && galJson.success && galJson.data) {
        setGallery(galJson.data);
      }
    } catch {
      setErrorMsg('Gagal menghubungi server pengaturan.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const setField = (key: string, val: string) => {
    setSettingsMap((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (isGoogleDriveFolderUrl(settingsMap.hero_image_url)) {
      setFeedback({
        tone: 'error',
        text: 'URL Foto Utama Hero adalah link folder Google Drive (/drive/folders/...). Buka foldernya dan salin link file fotonya (/file/d/...).',
      });
      return;
    }
    setSaving(true);
    const payloadSettings = {
      ...settingsMap,
      hero_image_url: normalizeImageUrl(settingsMap.hero_image_url),
    };
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: payloadSettings }),
      });
      const json = (await res.json()) as ApiResponse<{ map: Record<string, string> }>;
      if (!res.ok || !json.success) {
        setFeedback({ tone: 'error', text: json.message || 'Gagal menyimpan pengaturan.' });
        return;
      }
      if (json.data?.map) setSettingsMap(json.data.map);
      setFeedback({
        tone: 'success',
        text: 'Pengaturan sistem berhasil disimpan dan dicatat ke audit log.',
      });
    } catch {
      setFeedback({ tone: 'error', text: 'Gagal menghubungi server.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (isGoogleDriveFolderUrl(newPhotoUrl)) {
      setFeedback({
        tone: 'error',
        text: 'URL Galeri adalah link folder Google Drive (/drive/folders/...). Buka foldernya dan salin link file fotonya (/file/d/...).',
      });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operation: 'CREATE',
          judul: newPhotoTitle,
          deskripsi: newPhotoDesc,
          image_url: normalizeImageUrl(newPhotoUrl),
          urutan: gallery.length + 1,
          status: 'AKTIF',
        }),
      });
      const json = (await res.json()) as ApiResponse<GalleryItem[]>;
      if (!res.ok || !json.success || !json.data) {
        setFeedback({ tone: 'error', text: json.message || 'Gagal menambah foto galeri.' });
        return;
      }
      setGallery(json.data);
      setNewPhotoTitle('');
      setNewPhotoDesc('');
      setNewPhotoUrl('');
      setFeedback({ tone: 'success', text: 'Foto galeri berhasil ditambahkan.' });
    } catch {
      setFeedback({ tone: 'error', text: 'Gagal menambah foto galeri.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGallery = async (galeriId: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation: 'DELETE', galeri_id: galeriId }),
      });
      const json = (await res.json()) as ApiResponse<GalleryItem[]>;
      if (!res.ok || !json.success || !json.data) {
        setFeedback({ tone: 'error', text: json.message || 'Gagal menghapus foto.' });
        return;
      }
      setGallery(json.data);
      setFeedback({ tone: 'success', text: 'Foto galeri berhasil dihapus.' });
    } catch {
      setFeedback({ tone: 'error', text: 'Gagal menghapus foto.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;
  if (errorMsg) return <ErrorState message={errorMsg} onRetry={() => void loadAll()} />;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy">
          Pengaturan Sistem, Tarif, Konten, dan Galeri
        </h1>
        <p className="font-body text-body-sm text-text-gray mt-1">
          Perubahan harga tidak memengaruhi booking lama karena setiap booking menyimpan snapshot
          harga saat dibuat.
        </p>
      </div>

      {feedback && <AlertBanner tone={feedback.tone} message={feedback.text} />}

      <form onSubmit={handleSaveSettings} className="space-y-gutter-lg">
        <Card variant="white" className="p-gutter-xl space-y-gutter-md">
          <h2 className="font-headline text-title-lg text-deep-navy">
            Tarif Layanan dan Kapasitas Operasional
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <InputField
              id="set-domestik"
              label="Harga Tiket Domestik (Rp)"
              type="number"
              min={1}
              value={settingsMap.harga_tiket_domestik || ''}
              onChange={(e) => setField('harga_tiket_domestik', e.target.value)}
            />
            <InputField
              id="set-mancanegara"
              label="Harga Tiket Mancanegara (Rp)"
              type="number"
              min={1}
              value={settingsMap.harga_tiket_mancanegara || ''}
              onChange={(e) => setField('harga_tiket_mancanegara', e.target.value)}
            />
            <InputField
              id="set-camping"
              label="Harga Lahan Kemah / Area / Malam (Rp)"
              type="number"
              min={1}
              value={settingsMap.harga_lahan_camping || ''}
              onChange={(e) => setField('harga_lahan_camping', e.target.value)}
            />
            <InputField
              id="set-cap-camp"
              label="Kapasitas Default Area Camping"
              type="number"
              min={1}
              placeholder="Kosong = nonaktif"
              value={settingsMap.kapasitas_camping_default || ''}
              onChange={(e) => setField('kapasitas_camping_default', e.target.value)}
            />
            <InputField
              id="set-cap-daily"
              label="Batas Pengunjung Harian Tiket"
              type="number"
              min={1}
              placeholder="Kosong = tanpa batas"
              value={settingsMap.kapasitas_kunjungan_harian || ''}
              onChange={(e) => setField('kapasitas_kunjungan_harian', e.target.value)}
            />
            <InputField
              id="set-exp-tkt"
              label="Masa Berlaku Booking Tiket (Jam)"
              type="number"
              min={1}
              value={settingsMap.masa_berlaku_booking_tiket_jam || ''}
              onChange={(e) => setField('masa_berlaku_booking_tiket_jam', e.target.value)}
            />
            <InputField
              id="set-hold-cmp"
              label="Penahanan Booking Camping (Menit)"
              type="number"
              min={1}
              placeholder="Kosong = akhir hari check-in"
              value={settingsMap.masa_penahanan_booking_camping_menit || ''}
              onChange={(e) => setField('masa_penahanan_booking_camping_menit', e.target.value)}
            />
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="set-checkin-paid" className="font-label text-label-lg text-deep-navy">
                Kebijakan Check-in Wajib Lunas
              </label>
              <select
                id="set-checkin-paid"
                value={settingsMap.kebijakan_checkin_harus_lunas || 'TRUE'}
                onChange={(e) => setField('kebijakan_checkin_harus_lunas', e.target.value)}
                className="min-h-[44px] rounded-lg border border-light-outline-variant bg-white px-4 py-2.5 text-body-md"
              >
                <option value="TRUE">TRUE (Wajib LUNAS sebelum check-in)</option>
                <option value="FALSE">FALSE (Boleh check-in dahulu)</option>
              </select>
            </div>
          </div>
        </Card>

        <Card variant="white" className="p-gutter-xl space-y-gutter-md">
          <h2 className="font-headline text-title-lg text-deep-navy">
            Profil Destinasi, Lokasi, dan Kontak Resmi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <InputField
              id="set-nama"
              label="Nama Destinasi"
              value={settingsMap.nama_destinasi || ''}
              onChange={(e) => setField('nama_destinasi', e.target.value)}
            />
            <InputField
              id="set-wa"
              label="Nomor WhatsApp Resmi"
              placeholder="Contoh: 0812..."
              value={settingsMap.nomor_whatsapp || ''}
              onChange={(e) => setField('nomor_whatsapp', e.target.value)}
            />
            <InputField
              id="set-email"
              label="Email Resmi"
              value={settingsMap.email_resmi || ''}
              onChange={(e) => setField('email_resmi', e.target.value)}
            />
            <InputField
              id="set-hours"
              label="Jam Operasional (WITA)"
              placeholder="Contoh: 08.00 - 17.00 WITA"
              value={settingsMap.jam_operasional || ''}
              onChange={(e) => setField('jam_operasional', e.target.value)}
            />
            <InputField
              id="set-lat"
              label="Koordinat Latitude"
              placeholder="Contoh: -8.562100"
              value={(settingsMap.koordinat_lat || '').replace(/^'+/, '')}
              onChange={(e) => setField('koordinat_lat', e.target.value)}
            />
            <InputField
              id="set-lng"
              label="Koordinat Longitude"
              placeholder="Contoh: 116.123400"
              value={(settingsMap.koordinat_lng || '').replace(/^'+/, '')}
              onChange={(e) => setField('koordinat_lng', e.target.value)}
            />
          </div>

          <InputField
            id="set-alamat"
            label="Alamat Lengkap Resmi"
            value={settingsMap.alamat_lengkap || ''}
            onChange={(e) => setField('alamat_lengkap', e.target.value)}
          />
          <InputField
            id="set-hero-url"
            label="URL Foto atau Video Utama Hero (HTTPS / /videos/...)"
            placeholder="https://... atau /videos/hero.mp4 atau link YouTube"
            hint="Mendukung foto (HTTPS/Google Drive /file/d/...), video loop otomatis (.mp4/.webm atau /videos/hero.mp4), dan link YouTube."
            value={settingsMap.hero_image_url || ''}
            onChange={(e) => setField('hero_image_url', e.target.value)}
            onBlur={(e) => setField('hero_image_url', normalizeImageUrl(e.target.value))}
          />
          <LiveImagePreview url={settingsMap.hero_image_url || ''} label="Media Utama Hero" allowVideo />
          <TextareaField
            id="set-desc"
            label="Deskripsi Singkat Beranda"
            value={settingsMap.deskripsi_singkat || ''}
            onChange={(e) => setField('deskripsi_singkat', e.target.value)}
          />
          <TextareaField
            id="set-about"
            label="Profil Lengkap (Halaman Tentang)"
            rows={4}
            value={settingsMap.tentang_profil || ''}
            onChange={(e) => setField('tentang_profil', e.target.value)}
          />
          <InputField
            id="set-facilities"
            label="Fasilitas Terverifikasi (JSON Array)"
            placeholder='["Area Parkir","Mushola","Toilet Umum"]'
            value={settingsMap.fasilitas_terverifikasi || '[]'}
            onChange={(e) => setField('fasilitas_terverifikasi', e.target.value)}
          />
        </Card>

        <Card variant="white" className="p-gutter-xl space-y-gutter-md">
          <h2 className="font-headline text-title-lg text-deep-navy">Kebijakan dan Ketentuan</h2>
          <TextareaField
            id="set-pol-order"
            label="Kebijakan Pemesanan"
            value={settingsMap.kebijakan_pemesanan || ''}
            onChange={(e) => setField('kebijakan_pemesanan', e.target.value)}
          />
          <TextareaField
            id="set-pol-pay"
            label="Kebijakan Pembayaran"
            value={settingsMap.kebijakan_pembayaran || ''}
            onChange={(e) => setField('kebijakan_pembayaran', e.target.value)}
          />
          <TextareaField
            id="set-pol-cancel"
            label="Kebijakan Pembatalan"
            value={settingsMap.kebijakan_pembatalan || ''}
            onChange={(e) => setField('kebijakan_pembatalan', e.target.value)}
          />
          <TextareaField
            id="set-pol-camp"
            label="Ketentuan Camping"
            value={settingsMap.kebijakan_camping || ''}
            onChange={(e) => setField('kebijakan_camping', e.target.value)}
          />
          <TextareaField
            id="set-pol-priv"
            label="Kebijakan Privasi"
            value={settingsMap.kebijakan_privasi || ''}
            onChange={(e) => setField('kebijakan_privasi', e.target.value)}
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" size="lg" loading={saving}>
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>Simpan Semua Pengaturan</span>
            </Button>
          </div>
        </Card>
      </form>

      {/* Manajemen Galeri */}
      <Card variant="white" className="p-gutter-xl space-y-gutter-lg">
        <h2 className="font-headline text-title-lg text-deep-navy">Manajemen Galeri Foto</h2>

        <form onSubmit={handleAddGallery} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
          <div className="md:col-span-3">
            <InputField
              id="gal-title"
              label="Judul Foto"
              required
              value={newPhotoTitle}
              onChange={(e) => setNewPhotoTitle(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <InputField
              id="gal-url"
              label="URL Gambar (HTTPS)"
              required
              placeholder="https://... (link Google Drive otomatis dikonversi)"
              value={newPhotoUrl}
              onChange={(e) => setNewPhotoUrl(e.target.value)}
              onBlur={(e) => setNewPhotoUrl(normalizeImageUrl(e.target.value))}
            />
          </div>
          <div className="md:col-span-3">
            <InputField
              id="gal-desc"
              label="Deskripsi Singkat"
              value={newPhotoDesc}
              onChange={(e) => setNewPhotoDesc(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="secondary" fullWidth loading={saving}>
              <ImagePlus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah</span>
            </Button>
          </div>
        </form>

        <LiveImagePreview url={newPhotoUrl} label="Foto Galeri Baru" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {gallery.map((g) => (
            <div
              key={g.galeri_id}
              className="rounded-xl border border-light-outline-variant/60 p-gutter-md flex items-center justify-between gap-3 bg-cream"
            >
              <div className="min-w-0">
                <p className="font-headline text-title-md text-deep-navy truncate">{g.judul}</p>
                <p className="font-mono text-label-sm text-text-gray truncate">{g.image_url}</p>
              </div>
              <button
                type="button"
                aria-label={`Hapus foto ${g.judul}`}
                onClick={() => void handleDeleteGallery(g.galeri_id)}
                className="min-w-[40px] min-h-[40px] rounded-lg border border-error/40 text-error hover:bg-red-50 flex items-center justify-center shrink-0"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
