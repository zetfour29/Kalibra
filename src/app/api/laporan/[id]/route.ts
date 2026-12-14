export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/server-session';
import { mapLaporanRowToItem } from '@/lib/laporan-db';
import { formatWaktuLaporWib } from '@/lib/format-waktu';
import { sanitizeInput } from '@/lib/security';

const ALLOWED_STATUS = new Set([
  'Menunggu',
  'Diproses',
  'Dalam Perbaikan',
  'Menunggu Persetujuan',
  'Selesai',
  'Ditolak'
]);

const ALLOWED_PRIORITAS = new Set(['Rendah', 'Sedang', 'Tinggi', 'Darurat']);
const MAX_IMAGE_URL_LEN = 7_500_000;

function sanitizeSafeImageUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_IMAGE_URL_LEN) return null;
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) return trimmed;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return trimmed;
  return null;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid.' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const row = await prisma.laporan.findUnique({ where: { id } });

    if (!row) {
      return NextResponse.json(
        { success: false, message: `Laporan ${id} tidak ditemukan.` },
        { status: 404 }
      );
    }

    const isOwner =
      row.pelapor_id === user.id ||
      row.pelapor_email.toLowerCase() === user.email.toLowerCase();

    if (user.role === 'pelapor' && !isOwner) {
      return NextResponse.json(
        { success: false, message: 'Anda tidak memiliki izin melihat laporan ini.' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { success: true, data: mapLaporanRowToItem(row) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[GET /api/laporan/[id]] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil detail laporan.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid.' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.laporan.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: `Laporan ${id} tidak ditemukan.` },
        { status: 404 }
      );
    }

    const body = await request.json();
    const updateData: Record<string, unknown> = {
      updated_at: BigInt(Date.now())
    };

    // Feedback hanya boleh dikirim oleh pemilik laporan (atau super_admin) pada laporan yang Selesai
    if (body.feedback && typeof body.feedback === 'object') {
      const isOwner =
        existing.pelapor_id === user.id ||
        existing.pelapor_email.toLowerCase() === user.email.toLowerCase();

      if (!isOwner && user.role !== 'super_admin') {
        return NextResponse.json(
          { success: false, message: 'Anda hanya dapat memberikan feedback pada laporan Anda sendiri.' },
          { status: 403 }
        );
      }
      if (existing.status !== 'Selesai') {
        return NextResponse.json(
          { success: false, message: 'Feedback hanya dapat diberikan pada laporan yang telah Selesai.' },
          { status: 400 }
        );
      }

      const rating = Number(body.feedback.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return NextResponse.json(
          { success: false, message: 'Rating harus berupa angka 1 sampai 5.' },
          { status: 400 }
        );
      }
      updateData.feedback_rating = rating;
      updateData.feedback_komentar = sanitizeInput(String(body.feedback.komentar ?? '')).trim();
      updateData.feedback_tanggal = formatWaktuLaporWib(Date.now());
    }

    // Update operasional (hanya untuk teknisi, pimpinan, super_admin)
    const isStaff =
      user.role === 'teknisi' || user.role === 'pimpinan' || user.role === 'super_admin';

    if (isStaff) {
      if (typeof body.status === 'string' && ALLOWED_STATUS.has(body.status)) {
        updateData.status = body.status;
      }
      if (typeof body.prioritas === 'string' && ALLOWED_PRIORITAS.has(body.prioritas)) {
        updateData.prioritas = body.prioritas;
      }
      if (typeof body.teknisiNama === 'string') {
        updateData.teknisi_nama = sanitizeInput(body.teknisiNama).trim() || 'Belum ditugaskan';
      }
      if (typeof body.teknisiId === 'string') {
        updateData.teknisi_id = body.teknisiId;
      }
      if (typeof body.catatanTeknisi === 'string') {
        updateData.catatan_teknisi = sanitizeInput(body.catatanTeknisi).trim();
      }
      if (typeof body.catatanPimpinan === 'string') {
        updateData.catatan_pimpinan = sanitizeInput(body.catatanPimpinan).trim();
      }
      if (typeof body.alasanPenolakan === 'string') {
        updateData.alasan_penolakan = sanitizeInput(body.alasanPenolakan).trim();
      }
      if (typeof body.fotoPengerjaanUrl === 'string' && body.fotoPengerjaanUrl.trim().length > 0) {
        const safeUrl = sanitizeSafeImageUrl(body.fotoPengerjaanUrl);
        if (!safeUrl) {
          return NextResponse.json(
            { success: false, message: 'Format atau ukuran foto bukti pengerjaan tidak valid.' },
            { status: 400 }
          );
        }
        updateData.foto_pengerjaan_url = safeUrl;
      }
    } else if (!body.feedback) {
      return NextResponse.json(
        { success: false, message: 'Anda tidak memiliki izin mengubah status laporan.' },
        { status: 403 }
      );
    }

    const updated = await prisma.laporan.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json({
      success: true,
      message: `Laporan ${id} berhasil diperbarui.`,
      data: mapLaporanRowToItem(updated)
    });
  } catch (error) {
    console.error('[PATCH /api/laporan/[id]] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memperbarui laporan di database.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'super_admin') {
      return NextResponse.json(
        { success: false, message: 'Hanya Super Admin yang dapat menghapus laporan.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    await prisma.laporan.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: `Laporan ${id} berhasil dihapus.`
    });
  } catch (error) {
    console.error('[DELETE /api/laporan/[id]] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus laporan.' },
      { status: 500 }
    );
  }
}
