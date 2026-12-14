export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/server-session';
import { generateNextLaporanId, mapLaporanRowToItem } from '@/lib/laporan-db';
import { formatWaktuLaporWib } from '@/lib/format-waktu';
import {
  REPORT_STATUS_LIST,
  createStatusHistoryEntry,
  normalizeReportStatus
} from '@/lib/constants/report-status';
import { sanitizeInput } from '@/lib/security';

const ALLOWED_STATUS = new Set<string>(REPORT_STATUS_LIST);

const ALLOWED_PRIORITAS = new Set(['Rendah', 'Sedang', 'Tinggi', 'Darurat']);
const MAX_IMAGE_URL_LEN = 7_500_000; // ~5MB base64

function sanitizeSafeImageUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_IMAGE_URL_LEN) return null;
  if (/^https:\/\/[^\s]+$/i.test(trimmed)) return trimmed;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return trimmed;
  return null;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid. Silakan masuk terlebih dahulu.' },
        { status: 401 }
      );
    }

    const { searchParams } = request.nextUrl;
    const status = searchParams.get('status') ?? undefined;
    const kategori = searchParams.get('kategori') ?? undefined;
    const search = searchParams.get('search')?.trim() ?? undefined;
    const mine = searchParams.get('mine') === 'true';

    const where: Record<string, unknown> = {};

    if (status && status !== 'Semua' && status !== 'ALL') {
      const normalized = normalizeReportStatus(status);
      if (ALLOWED_STATUS.has(normalized)) {
        where.status = normalized;
      }
    }
    if (kategori && kategori !== 'Semua') {
      where.kategori = kategori;
    }

    // Isolasi data pelapor: pelapor hanya dapat melihat laporannya sendiri
    if (mine || user.role === 'pelapor') {
      where.OR = [{ pelapor_id: user.id }, { pelapor_email: user.email }];
    }

    if (search) {
      where.AND = [
        {
          OR: [
            { id: { contains: search, mode: 'insensitive' } },
            { judul: { contains: search, mode: 'insensitive' } },
            { lokasi: { contains: search, mode: 'insensitive' } },
            { gedung: { contains: search, mode: 'insensitive' } },
            { pelapor_nama: { contains: search, mode: 'insensitive' } }
          ]
        }
      ];
    }

    const rows = await prisma.laporan.findMany({
      where,
      orderBy: { created_at: 'desc' }
    });

    return NextResponse.json(
      {
        success: true,
        data: rows.map(mapLaporanRowToItem),
        total: rows.length
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[GET /api/laporan] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal memuat data laporan dari database.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Sesi login tidak valid. Silakan masuk terlebih dahulu.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const judul = sanitizeInput(String(body.judul ?? '')).trim();
    const kategori = sanitizeInput(String(body.kategori ?? 'Elektrikal')).trim();
    const gedung = sanitizeInput(String(body.gedung ?? 'Dewi Sartika')).trim();
    const lantai = body.lantai ? sanitizeInput(String(body.lantai)).trim() : null;
    const ruang = sanitizeInput(String(body.ruang ?? '')).trim();
    const deskripsi = sanitizeInput(String(body.deskripsi ?? '')).trim();
    const prioritasRaw = sanitizeInput(String(body.prioritas ?? 'Sedang')).trim();
    const prioritas = ALLOWED_PRIORITAS.has(prioritasRaw) ? prioritasRaw : 'Sedang';
    const fotoUrl = sanitizeSafeImageUrl(body.fotoUrl);

    if (body.fotoUrl && !fotoUrl) {
      return NextResponse.json(
        { success: false, message: 'Format atau ukuran URL foto tidak valid.' },
        { status: 400 }
      );
    }

    if (!judul || !ruang || !deskripsi) {
      return NextResponse.json(
        { success: false, message: 'Judul, ruangan, dan deskripsi wajib diisi.' },
        { status: 400 }
      );
    }

    const id = await generateNextLaporanId();
    const now = Date.now();
    const tanggal = formatWaktuLaporWib(now);
    const lokasi = lantai ? `${gedung}, ${ruang} (${lantai})` : `${gedung}, ${ruang}`;
    const initialHistory = [
      createStatusHistoryEntry({
        actor: user.nama,
        actorRole: 'pelapor',
        fromStatus: null,
        toStatus: 'MENUNGGU_VERIFIKASI',
        catatan: 'Laporan kerusakan fasilitas baru diajukan oleh pelapor.',
        timestampMs: now
      })
    ];

    const created = await prisma.laporan.create({
      data: {
        id,
        judul,
        kategori,
        gedung,
        lantai,
        ruang,
        lokasi,
        deskripsi,
        pelapor_id: user.id,
        pelapor_nama: user.nama,
        pelapor_email: user.email,
        pelapor_telepon: user.nomor_hp || '-',
        teknisi_nama: 'Belum ditugaskan',
        status: 'MENUNGGU_VERIFIKASI',
        status_history: JSON.stringify(initialHistory),
        prioritas,
        tanggal,
        foto_url: fotoUrl,
        created_at: BigInt(now),
        updated_at: BigInt(now)
      }
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Laporan berhasil disimpan ke database.',
        data: mapLaporanRowToItem(created)
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[POST /api/laporan] Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menyimpan laporan baru ke database.' },
      { status: 500 }
    );
  }
}
