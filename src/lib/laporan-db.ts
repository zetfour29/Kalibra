import 'server-only';
import { prisma } from '@/lib/db';
import type { Laporan } from '@prisma/client';
import type { GedungKampus, KategoriLaporan, LaporanItem } from '@/lib/mock/unj-fix';
import type { Product, UrgensiLaporan } from '@/constants/mock-api';
import { formatWaktuLaporWib } from '@/lib/format-waktu';
import { normalizeReportStatus, parseStatusHistory } from '@/lib/constants/report-status';

const DEFAULT_FACILITY_PHOTO =
  'https://kxyawhzdxykbaplhtdob.supabase.co/storage/v1/object/public/assets/gedung-ft-unj.jpg';

export function mapLaporanRowToItem(row: Laporan): LaporanItem {
  const status = normalizeReportStatus(row.status);
  const history = parseStatusHistory(row.status_history);
  const formattedTanggal = formatWaktuLaporWib(Number(row.created_at));

  return {
    id: row.id,
    judul: row.judul,
    kategori: row.kategori as KategoriLaporan,
    gedung: row.gedung as GedungKampus,
    lantai: row.lantai ?? undefined,
    ruang: row.ruang,
    lokasi: row.lokasi,
    deskripsi: row.deskripsi,
    pelaporNama: row.pelapor_nama,
    pelaporEmail: row.pelapor_email,
    pelaporTelepon: row.pelapor_telepon,
    teknisiNama: row.teknisi_nama,
    status,
    tanggal: formattedTanggal,
    prioritas: (row.prioritas as UrgensiLaporan) || 'Sedang',
    fotoUrl: row.foto_url ?? undefined,
    fotoPengerjaanUrl: row.foto_pengerjaan_url ?? undefined,
    catatanTeknisi: row.catatan_teknisi ?? undefined,
    catatanPimpinan: row.catatan_pimpinan ?? undefined,
    alasanPenolakan: row.alasan_penolakan ?? undefined,
    statusHistory:
      history.length > 0
        ? history
        : [
            {
              timestamp: formattedTanggal,
              actor: row.pelapor_nama,
              actorRole: 'pelapor',
              fromStatus: null,
              toStatus: status,
              catatan: 'Laporan dibuat oleh pelapor.'
            }
          ],
    feedback:
      row.feedback_rating != null
        ? {
            rating: row.feedback_rating,
            komentar: row.feedback_komentar ?? '',
            tanggal: row.feedback_tanggal ?? formattedTanggal
          }
        : undefined
  };
}

export function mapLaporanRowToProduct(row: Laporan): Product {
  return {
    id: row.seq_id,
    name: `${row.judul} (${row.gedung} - ${row.ruang})`,
    description: row.deskripsi,
    category: row.kategori,
    photo_url: row.foto_url || DEFAULT_FACILITY_PHOTO,
    price: row.feedback_rating ? row.feedback_rating * 4 : 12,
    prioritas: (row.prioritas as UrgensiLaporan) || 'Sedang',
    status: normalizeReportStatus(row.status),
    teknisiNama: row.teknisi_nama,
    alasanPenolakan: row.alasan_penolakan ?? undefined,
    created_at: new Date(Number(row.created_at)).toISOString(),
    updated_at: new Date(Number(row.updated_at)).toISOString()
  };
}

export async function generateNextLaporanId(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `LAP-${year}-`;

  const latest = await prisma.laporan.findFirst({
    where: { id: { startsWith: prefix } },
    orderBy: { seq_id: 'desc' },
    select: { id: true, seq_id: true }
  });

  let nextNum = 1;
  if (latest) {
    const parts = latest.id.split('-');
    const parsed = Number.parseInt(parts[2] ?? '', 10);
    nextNum = Number.isFinite(parsed) ? parsed + 1 : latest.seq_id + 1;
  }

  return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

export async function getAllLaporanFromDb(): Promise<LaporanItem[]> {
  const rows = await prisma.laporan.findMany({
    orderBy: { created_at: 'desc' }
  });
  return rows.map(mapLaporanRowToItem);
}
