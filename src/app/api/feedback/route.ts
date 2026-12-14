export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/server-session';
import { formatWaktuLaporWib } from '@/lib/format-waktu';
import { canSubmitFeedback } from '@/lib/constants/report-status';
import { sanitizeInput } from '@/lib/security';

export interface FeedbackApiEntry {
  id: string;
  target: 'teknisi' | 'kalibra';
  reportId: string;
  judul: string;
  kategori: string;
  gedung: string;
  ruang: string;
  lokasi: string;
  pelaporNama: string;
  pelaporEmail: string;
  teknisiNama: string;
  rating: number;
  komentar: string;
  tanggal: string;
  tags: string[];
  createdAt: number;
}

function parseTags(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((t) => typeof t === 'string') : [];
  } catch {
    return [];
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid.' },
        { status: 401 }
      );
    }

    const { searchParams } = request.nextUrl;
    const targetParam = searchParams.get('target');
    const mine = searchParams.get('mine') === 'true' || user.role === 'pelapor';

    const fbWhere: Record<string, unknown> = {};
    if (targetParam === 'teknisi' || targetParam === 'kalibra') {
      fbWhere.target = targetParam;
    }
    if (mine) {
      fbWhere.OR = [{ pelapor_id: user.id }, { pelapor_email: user.email }];
    }

    const [feedbackRows, laporanRows] = await Promise.all([
      prisma.feedback.findMany({
        where: fbWhere,
        orderBy: { created_at: 'desc' }
      }),
      targetParam === 'kalibra'
        ? Promise.resolve([])
        : prisma.laporan.findMany({
            where: {
              feedback_rating: { not: null },
              ...(mine
                ? { OR: [{ pelapor_id: user.id }, { pelapor_email: user.email }] }
                : {})
            },
            orderBy: { updated_at: 'desc' }
          })
    ]);

    const seenLaporanIds = new Set<string>();
    const results: FeedbackApiEntry[] = [];

    for (const row of feedbackRows) {
      if (row.laporan_id) {
        seenLaporanIds.add(row.laporan_id);
      }
      results.push({
        id: row.id,
        target: row.target === 'kalibra' ? 'kalibra' : 'teknisi',
        reportId: row.laporan_id || 'KALIBRA-UMUM',
        judul: row.judul,
        kategori: row.kategori,
        gedung: row.gedung,
        ruang: row.ruang,
        lokasi: row.lokasi,
        pelaporNama: row.pelapor_nama,
        pelaporEmail: row.pelapor_email,
        teknisiNama: row.teknisi_nama,
        rating: row.rating,
        komentar: row.komentar,
        tanggal: row.tanggal,
        tags: parseTags(row.tags),
        createdAt: Number(row.created_at)
      });
    }

    // Gabungkan feedback bawaan dari tabel laporan yang belum ada di tabel feedback
    for (const lap of laporanRows) {
      if (seenLaporanIds.has(lap.id) || lap.feedback_rating == null) continue;
      results.push({
        id: `REV-${lap.id}`,
        target: 'teknisi',
        reportId: lap.id,
        judul: lap.judul,
        kategori: lap.kategori,
        gedung: lap.gedung,
        ruang: lap.ruang,
        lokasi: lap.lokasi,
        pelaporNama: lap.pelapor_nama,
        pelaporEmail: lap.pelapor_email,
        teknisiNama: lap.teknisi_nama || 'Tim Teknisi Sarpras FT UNJ',
        rating: lap.feedback_rating,
        komentar: lap.feedback_komentar || '',
        tanggal: lap.feedback_tanggal || formatWaktuLaporWib(Number(lap.updated_at)),
        tags: ['Penanganan Rapi', 'Fasilitas Berfungsi Normal'],
        createdAt: Number(lap.updated_at)
      });
    }

    results.sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json(
      { success: true, data: results, total: results.length },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[GET /api/feedback] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat data feedback dari database.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const rating = Number(body.rating);
    const komentar = sanitizeInput(String(body.komentar ?? '')).trim();
    const rawTarget = body.target === 'kalibra' ? 'kalibra' : 'teknisi';
    const rawReportId =
      typeof body.reportId === 'string' && body.reportId.trim() && body.reportId !== 'GENERAL'
        ? body.reportId.trim()
        : null;
    const tags: string[] = Array.isArray(body.tags)
      ? body.tags
          .filter((t: unknown): t is string => typeof t === 'string')
          .map((t: string) => sanitizeInput(t).trim())
          .filter(Boolean)
          .slice(0, 8)
      : [];

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: 'Rating harus berupa angka 1 sampai 5.' },
        { status: 400 }
      );
    }
    if (!komentar) {
      return NextResponse.json(
        { success: false, message: 'Komentar atau ulasan wajib diisi.' },
        { status: 400 }
      );
    }

    const now = Date.now();
    const tanggal = formatWaktuLaporWib(now);

    if (rawReportId) {
      const laporan = await prisma.laporan.findUnique({ where: { id: rawReportId } });
      if (!laporan) {
        return NextResponse.json(
          { success: false, message: `Laporan ${rawReportId} tidak ditemukan.` },
          { status: 404 }
        );
      }

      const isOwner =
        laporan.pelapor_id === user.id ||
        laporan.pelapor_email.toLowerCase() === user.email.toLowerCase();
      if (!isOwner && user.role !== 'super_admin') {
        return NextResponse.json(
          { success: false, message: 'Anda hanya dapat memberi feedback pada laporan Anda sendiri.' },
          { status: 403 }
        );
      }
      if (!canSubmitFeedback(laporan.status)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Feedback hanya dapat diberikan pada laporan yang telah berstatus Selesai (Closed).'
          },
          { status: 400 }
        );
      }

      // 1. Sinkronkan juga ke kolom feedback pada tabel laporan
      await prisma.laporan.update({
        where: { id: laporan.id },
        data: {
          feedback_rating: rating,
          feedback_komentar: komentar,
          feedback_tanggal: tanggal,
          updated_at: BigInt(now)
        }
      });

      // 2. Hapus feedback lama untuk laporan ini agar tidak dobel, lalu simpan yang terbaru
      await prisma.feedback.deleteMany({
        where: { laporan_id: laporan.id }
      });

      const created = await prisma.feedback.create({
        data: {
          target: 'teknisi',
          laporan_id: laporan.id,
          judul: laporan.judul,
          kategori: laporan.kategori,
          gedung: laporan.gedung,
          ruang: laporan.ruang,
          lokasi: laporan.lokasi,
          pelapor_id: user.id,
          pelapor_nama: user.nama,
          pelapor_email: user.email,
          teknisi_nama: laporan.teknisi_nama || 'Tim Teknisi Sarpras FT UNJ',
          rating,
          komentar,
          tags: JSON.stringify(tags),
          tanggal,
          created_at: BigInt(now)
        }
      });

      return NextResponse.json(
        {
          success: true,
          message: 'Feedback untuk Teknisi berhasil disimpan ke database.',
          data: {
            id: created.id,
            target: 'teknisi',
            reportId: laporan.id,
            judul: created.judul,
            kategori: created.kategori,
            gedung: created.gedung,
            ruang: created.ruang,
            lokasi: created.lokasi,
            pelaporNama: created.pelapor_nama,
            pelaporEmail: created.pelapor_email,
            teknisiNama: created.teknisi_nama,
            rating: created.rating,
            komentar: created.komentar,
            tanggal: created.tanggal,
            tags,
            createdAt: now
          } satisfies FeedbackApiEntry
        },
        { status: 201 }
      );
    }

    // Feedback umum untuk Sistem KALIBRA (atau Teknisi umum)
    const isKalibra = rawTarget === 'kalibra';
    const created = await prisma.feedback.create({
      data: {
        target: rawTarget,
        laporan_id: null,
        judul: isKalibra
          ? 'Feedback Umum Layanan & Aplikasi KALIBRA'
          : 'Feedback Umum Kinerja Teknisi Sarpras FT UNJ',
        kategori: isKalibra ? 'Sistem KALIBRA' : 'Layanan Teknisi',
        gedung: 'Kampus FT UNJ',
        ruang: 'Layanan Umum',
        lokasi: 'Fakultas Teknik UNJ',
        pelapor_id: user.id,
        pelapor_nama: user.nama,
        pelapor_email: user.email,
        teknisi_nama: isKalibra
          ? 'Tim Pengelola Sistem KALIBRA'
          : 'Tim Teknisi Sarpras FT UNJ',
        rating,
        komentar,
        tags: JSON.stringify(tags),
        tanggal,
        created_at: BigInt(now)
      }
    });

    return NextResponse.json(
      {
        success: true,
        message: isKalibra
          ? 'Feedback untuk KALIBRA berhasil disimpan ke database.'
          : 'Feedback untuk Teknisi berhasil disimpan ke database.',
        data: {
          id: created.id,
          target: rawTarget,
          reportId: isKalibra ? 'KALIBRA-UMUM' : 'TEKNISI-UMUM',
          judul: created.judul,
          kategori: created.kategori,
          gedung: created.gedung,
          ruang: created.ruang,
          lokasi: created.lokasi,
          pelaporNama: created.pelapor_nama,
          pelaporEmail: created.pelapor_email,
          teknisiNama: created.teknisi_nama,
          rating: created.rating,
          komentar: created.komentar,
          tanggal: created.tanggal,
          tags,
          createdAt: now
        } satisfies FeedbackApiEntry
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/feedback] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan feedback ke database.' },
      { status: 500 }
    );
  }
}
