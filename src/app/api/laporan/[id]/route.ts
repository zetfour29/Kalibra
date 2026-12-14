export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/server-session';
import { mapLaporanRowToItem } from '@/lib/laporan-db';
import { formatWaktuLaporWib } from '@/lib/format-waktu';
import {
  canSubmitFeedback,
  createStatusHistoryEntry,
  normalizeReportStatus,
  parseStatusHistory,
  validateStatusTransition,
  type ActorRole
} from '@/lib/constants/report-status';
import { sanitizeInput } from '@/lib/security';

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
    const now = Date.now();
    const currentStatus = normalizeReportStatus(existing.status);
    const updateData: Record<string, unknown> = {
      updated_at: BigInt(now)
    };

    // 1. Feedback hanya boleh dikirim oleh pemilik laporan (atau super_admin) pada laporan SELESAI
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
      if (!canSubmitFeedback(currentStatus)) {
        return NextResponse.json(
          {
            success: false,
            message: 'Feedback hanya dapat diberikan pada laporan yang telah berstatus Selesai (Closed).'
          },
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
      updateData.feedback_tanggal = formatWaktuLaporWib(now);
    }

    // 2. Update operasional (hanya untuk teknisi, pimpinan, super_admin)
    const isStaff =
      user.role === 'teknisi' || user.role === 'pimpinan' || user.role === 'super_admin';

    if (isStaff) {
      const nextFotoUrl =
        typeof body.fotoPengerjaanUrl === 'string' && body.fotoPengerjaanUrl.trim().length > 0
          ? sanitizeSafeImageUrl(body.fotoPengerjaanUrl)
          : existing.foto_pengerjaan_url;

      if (
        typeof body.fotoPengerjaanUrl === 'string' &&
        body.fotoPengerjaanUrl.trim().length > 0 &&
        !nextFotoUrl
      ) {
        return NextResponse.json(
          { success: false, message: 'Format atau ukuran foto bukti pengerjaan tidak valid.' },
          { status: 400 }
        );
      }

      const cleanCatatanTeknisi =
        typeof body.catatanTeknisi === 'string'
          ? sanitizeInput(body.catatanTeknisi).trim()
          : undefined;
      const cleanCatatanPimpinan =
        typeof body.catatanPimpinan === 'string'
          ? sanitizeInput(body.catatanPimpinan).trim()
          : undefined;
      const cleanAlasanPenolakan =
        typeof body.alasanPenolakan === 'string'
          ? sanitizeInput(body.alasanPenolakan).trim()
          : undefined;
      const cleanReason =
        typeof body.reason === 'string'
          ? sanitizeInput(body.reason).trim()
          : cleanAlasanPenolakan || cleanCatatanPimpinan || cleanCatatanTeknisi || '';
      const cleanTeknisiNama =
        typeof body.teknisiNama === 'string'
          ? sanitizeInput(body.teknisiNama).trim()
          : existing.teknisi_nama;

      if (typeof body.status === 'string' && body.status.trim().length > 0) {
        const nextStatus = normalizeReportStatus(body.status);
        const check = validateStatusTransition({
          currentStatus,
          nextStatus,
          actorRole: user.role as ActorRole,
          reason: cleanReason,
          fotoPengerjaanUrl: nextFotoUrl,
          teknisiNama: cleanTeknisiNama
        });

        if (!check.valid) {
          return NextResponse.json(
            { success: false, message: check.error || 'Transisi status tidak diizinkan.' },
            { status: 400 }
          );
        }

        updateData.status = nextStatus;

        // Append state-machine audit log
        const existingHistory = parseStatusHistory(existing.status_history);
        const newEntry = createStatusHistoryEntry({
          actor: user.nama,
          actorRole: user.role as ActorRole,
          fromStatus: currentStatus,
          toStatus: nextStatus,
          catatan:
            cleanReason ||
            (nextStatus === 'DITUGASKAN'
              ? `Ditugaskan ke ${cleanTeknisiNama}`
              : nextStatus === 'DALAM_PERBAIKAN'
                ? 'Teknisi mulai mengerjakan perbaikan di lapangan.'
                : nextStatus === 'SELESAI'
                  ? 'Perbaikan disetujui (ACC) oleh Pimpinan.'
                  : undefined),
          timestampMs: now
        });
        updateData.status_history = JSON.stringify([...existingHistory, newEntry]);
      }

      if (typeof body.prioritas === 'string' && ALLOWED_PRIORITAS.has(body.prioritas)) {
        updateData.prioritas = body.prioritas;
      }
      if (typeof body.teknisiNama === 'string') {
        updateData.teknisi_nama = cleanTeknisiNama || 'Belum ditugaskan';
      }
      if (typeof body.teknisiId === 'string') {
        updateData.teknisi_id = body.teknisiId;
      }
      if (cleanCatatanTeknisi !== undefined) {
        updateData.catatan_teknisi = cleanCatatanTeknisi;
      }
      if (cleanCatatanPimpinan !== undefined) {
        updateData.catatan_pimpinan = cleanCatatanPimpinan;
      }
      if (cleanAlasanPenolakan !== undefined) {
        updateData.alasan_penolakan = cleanAlasanPenolakan;
      }
      if (
        typeof body.fotoPengerjaanUrl === 'string' &&
        body.fotoPengerjaanUrl.trim().length > 0 &&
        nextFotoUrl
      ) {
        updateData.foto_pengerjaan_url = nextFotoUrl;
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
