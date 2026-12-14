import type { LaporanItem } from '@/lib/mock/unj-fix';
import type { StatusLaporan } from '@/lib/constants/report-status';
import type { UrgensiLaporan } from '@/constants/mock-api';

export interface CreateLaporanPayload {
  judul: string;
  kategori: string;
  gedung: string;
  lantai?: string;
  ruang: string;
  deskripsi: string;
  prioritas: UrgensiLaporan;
  fotoUrl?: string;
}

export interface UpdateLaporanPayload {
  status?: StatusLaporan;
  prioritas?: UrgensiLaporan;
  teknisiNama?: string;
  teknisiId?: string;
  catatanTeknisi?: string;
  catatanPimpinan?: string;
  alasanPenolakan?: string;
  reason?: string;
  fotoPengerjaanUrl?: string;
  feedback?: {
    rating: number;
    komentar: string;
  };
}

export async function fetchLaporanList(params?: {
  mine?: boolean;
  status?: string;
  kategori?: string;
  search?: string;
}): Promise<LaporanItem[]> {
  const qs = new URLSearchParams();
  if (params?.mine) qs.set('mine', 'true');
  if (params?.status) qs.set('status', params.status);
  if (params?.kategori) qs.set('kategori', params.kategori);
  if (params?.search) qs.set('search', params.search);

  const query = qs.toString();
  const res = await fetch(`/api/laporan${query ? `?${query}` : ''}`, {
    cache: 'no-store'
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat laporan (${res.status})`);
  }

  const json = await res.json();
  return (json.data ?? []) as LaporanItem[];
}

export async function fetchLaporanById(id: string): Promise<LaporanItem | null> {
  const res = await fetch(`/api/laporan/${encodeURIComponent(id)}`, {
    cache: 'no-store'
  });

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Gagal memuat detail laporan (${res.status})`);
  }

  const json = await res.json();
  return (json.data ?? null) as LaporanItem | null;
}

export async function createLaporanApi(payload: CreateLaporanPayload): Promise<LaporanItem> {
  const res = await fetch('/api/laporan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || 'Gagal mengirim laporan baru.');
  }
  return json.data as LaporanItem;
}

export async function updateLaporanApi(
  id: string,
  payload: UpdateLaporanPayload
): Promise<LaporanItem> {
  const res = await fetch(`/api/laporan/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || 'Gagal memperbarui laporan.');
  }
  return json.data as LaporanItem;
}
