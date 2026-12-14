import type { FeedbackApiEntry } from '@/app/api/feedback/route';
import type { FeedbackReviewEntry } from '@/lib/laporan-stats';

export type FeedbackTarget = 'teknisi' | 'kalibra';

export interface CreateFeedbackPayload {
  target: FeedbackTarget;
  reportId?: string;
  rating: number;
  komentar: string;
  tags?: string[];
}

export async function fetchFeedbackList(params?: {
  target?: FeedbackTarget;
  mine?: boolean;
}): Promise<FeedbackApiEntry[]> {
  const qs = new URLSearchParams();
  if (params?.target) qs.set('target', params.target);
  if (params?.mine) qs.set('mine', 'true');

  const query = qs.toString();
  const res = await fetch(`/api/feedback${query ? `?${query}` : ''}`, {
    cache: 'no-store'
  });

  if (!res.ok) {
    throw new Error(`Gagal memuat feedback (${res.status})`);
  }

  const json = await res.json();
  return (json.data ?? []) as FeedbackApiEntry[];
}

export async function createFeedbackApi(
  payload: CreateFeedbackPayload
): Promise<FeedbackApiEntry> {
  const res = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || 'Gagal menyimpan feedback ke database.');
  }
  return json.data as FeedbackApiEntry;
}

export function toFeedbackReviewEntry(entry: FeedbackApiEntry): FeedbackReviewEntry {
  return {
    id: entry.id,
    reportId: entry.reportId,
    judul: entry.judul,
    kategori: entry.kategori,
    gedung: entry.gedung,
    ruang: entry.ruang,
    lokasi: entry.lokasi,
    pelaporNama: entry.pelaporNama,
    pelaporEmail: entry.pelaporEmail,
    teknisiNama: entry.teknisiNama,
    rating: entry.rating,
    komentar: entry.komentar,
    tanggal: entry.tanggal,
    tags: entry.tags.length > 0 ? entry.tags : ['Penanganan Rapi']
  };
}
