export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { computeSatisfactionSummary, getSystemMetrics, type FeedbackReviewEntry } from '@/lib/laporan-stats';
import { mapLaporanRowToItem } from '@/lib/laporan-db';

export async function GET() {
  let activeUsersCount = 0;
  let activeTeknisiCount = 0;
  let dbConnected = false;
  let metrics = getSystemMetrics();

  try {
    const [usersCount, teknisiCount, laporanRows, feedbackRows] = await Promise.all([
      prisma.user.count({ where: { status: 'aktif' } }),
      prisma.user.count({ where: { role: 'teknisi', status: 'aktif' } }),
      prisma.laporan.findMany({ orderBy: { created_at: 'desc' } }),
      prisma.feedback.findMany({ orderBy: { created_at: 'desc' } })
    ]);
    activeUsersCount = usersCount;
    activeTeknisiCount = teknisiCount;
    dbConnected = true;

    if (laporanRows.length > 0) {
      metrics = getSystemMetrics(laporanRows.map(mapLaporanRowToItem));
    }

    if (feedbackRows.length > 0) {
      const seenLaporan = new Set(
        feedbackRows.map((f) => f.laporan_id).filter((id): id is string => Boolean(id))
      );
      const mergedReviews: FeedbackReviewEntry[] = [
        ...feedbackRows.map((f) => ({
          id: f.id,
          reportId: f.laporan_id || (f.target === 'kalibra' ? 'KALIBRA-UMUM' : 'TEKNISI-UMUM'),
          judul: f.judul,
          kategori: f.kategori,
          gedung: f.gedung,
          ruang: f.ruang,
          lokasi: f.lokasi,
          pelaporNama: f.pelapor_nama,
          pelaporEmail: f.pelapor_email,
          teknisiNama: f.teknisi_nama,
          rating: f.rating,
          komentar: f.komentar,
          tanggal: f.tanggal,
          tags: []
        })),
        ...metrics.satisfaction.reviews.filter((r) => !seenLaporan.has(r.reportId))
      ];
      metrics = {
        ...metrics,
        satisfaction: computeSatisfactionSummary(mergedReviews)
      };
    }
  } catch {
    // Fallback deterministik jika DB sedang tidak terjangkau
    dbConnected = false;
  }

  return NextResponse.json(
    {
      status: 'success',
      data: {
        dbConnected,
        activeUsersCount,
        activeTeknisiCount,
        totalLaporan: metrics.totalLaporan,
        selesaiCount: metrics.selesaiCount,
        diprosesCount: metrics.diprosesCount,
        menungguCount: metrics.menungguCount,
        selesaiPercentage: metrics.selesaiPercentage,
        slaResponJam: metrics.slaResponJam,
        averageRating: metrics.satisfaction.averageRating,
        totalReviews: metrics.satisfaction.totalReviews,
        csatPercentage: metrics.satisfaction.csatPercentage
      }
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      }
    }
  );
}
