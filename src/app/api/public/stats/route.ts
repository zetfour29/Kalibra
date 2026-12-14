export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSystemMetrics } from '@/lib/laporan-stats';
import { mapLaporanRowToItem } from '@/lib/laporan-db';

export async function GET() {
  let activeUsersCount = 0;
  let activeTeknisiCount = 0;
  let dbConnected = false;
  let metrics = getSystemMetrics();

  try {
    const [usersCount, teknisiCount, laporanRows] = await Promise.all([
      prisma.user.count({ where: { status: 'aktif' } }),
      prisma.user.count({ where: { role: 'teknisi', status: 'aktif' } }),
      prisma.laporan.findMany({ orderBy: { created_at: 'desc' } })
    ]);
    activeUsersCount = usersCount;
    activeTeknisiCount = teknisiCount;
    dbConnected = true;

    if (laporanRows.length > 0) {
      metrics = getSystemMetrics(laporanRows.map(mapLaporanRowToItem));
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
