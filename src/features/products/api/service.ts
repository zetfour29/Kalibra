'use server';

import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/server-session';
import { generateNextLaporanId, mapLaporanRowToProduct } from '@/lib/laporan-db';
import { formatWaktuLaporWib } from '@/lib/format-waktu';
import {
  createStatusHistoryEntry,
  normalizeReportStatus,
  parseStatusHistory,
  validateStatusTransition
} from '@/lib/constants/report-status';
import { fakeProducts } from '@/constants/mock-api';
import type {
  ProductFilters,
  ProductsResponse,
  ProductByIdResponse,
  ProductMutationPayload
} from './types';

async function requireStaffAccess() {
  const actor = await getCurrentUser();
  if (
    !actor ||
    (actor.role !== 'super_admin' && actor.role !== 'pimpinan' && actor.role !== 'teknisi')
  ) {
    throw new Error('Akses ditolak: hanya staf berwenang yang dapat mengakses data ini.');
  }
  return actor;
}

async function requireSuperAdminAccess() {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'super_admin') {
    throw new Error('Akses ditolak: hanya Super Admin yang diizinkan mengubah laporan fasilitas.');
  }
  return actor;
}

function cleanFilterValue(raw?: string): string[] {
  if (!raw) return [];
  const cleaned = raw.replace(/^in\./i, '').trim();
  return cleaned
    .split(',')
    .map((s) => s.replace(/^"+|"+$/g, '').trim())
    .filter(Boolean);
}

function cleanSearchValue(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/^ilike\./i, '').replace(/%/g, '').trim();
}

export async function getProducts(filters: ProductFilters): Promise<ProductsResponse> {
  await requireStaffAccess();
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const offset = (page - 1) * limit;

  try {
    const categories = cleanFilterValue(filters.categories);
    const search = cleanSearchValue(filters.search);

    const where: Record<string, unknown> = {};
    if (categories.length > 0) {
      where.kategori = { in: categories };
    }
    if (search) {
      where.OR = [
        { id: { contains: search, mode: 'insensitive' } },
        { judul: { contains: search, mode: 'insensitive' } },
        { deskripsi: { contains: search, mode: 'insensitive' } },
        { lokasi: { contains: search, mode: 'insensitive' } },
        { kategori: { contains: search, mode: 'insensitive' } },
        { status: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [total, rows] = await Promise.all([
      prisma.laporan.count({ where }),
      prisma.laporan.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      })
    ]);

    return {
      success: true,
      time: new Date().toISOString(),
      message: 'Data laporan fasilitas dari Supabase PostgreSQL',
      total_products: total,
      offset,
      limit,
      products: rows.map(mapLaporanRowToProduct)
    };
  } catch {
    return fakeProducts.getProducts(filters);
  }
}

export async function getProductById(id: number): Promise<ProductByIdResponse> {
  await requireStaffAccess();
  try {
    const row = await prisma.laporan.findUnique({ where: { seq_id: id } });
    if (!row) {
      return {
        success: false,
        time: new Date().toISOString(),
        message: `Laporan #${id} tidak ditemukan`,
        product: null as unknown as ProductByIdResponse['product']
      };
    }

    return {
      success: true,
      time: new Date().toISOString(),
      message: 'Detail laporan ditemukan',
      product: mapLaporanRowToProduct(row)
    };
  } catch {
    return fakeProducts.getProductById(id) as Promise<ProductByIdResponse>;
  }
}

export async function createProduct(data: ProductMutationPayload) {
  const actor = await requireSuperAdminAccess();
  const id = await generateNextLaporanId();
  const now = Date.now();
  const initialHistory = [
    createStatusHistoryEntry({
      actor: actor.nama,
      actorRole: 'super_admin',
      fromStatus: null,
      toStatus: 'MENUNGGU_VERIFIKASI',
      catatan: 'Laporan fasilitas dibuat melalui panel SuperAdmin.',
      timestampMs: now
    })
  ];
  const created = await prisma.laporan.create({
    data: {
      id,
      judul: data.name || 'Laporan Fasilitas Baru',
      kategori: data.category || 'Elektrikal',
      gedung: 'Gedung L FT UNJ',
      ruang: 'Area Umum FT UNJ',
      lokasi: 'Gedung L FT UNJ',
      deskripsi: data.description || '-',
      pelapor_nama: actor.nama,
      pelapor_email: actor.email,
      pelapor_telepon: '-',
      teknisi_nama: data.teknisiNama || 'Belum ditugaskan',
      status: 'MENUNGGU_VERIFIKASI',
      status_history: JSON.stringify(initialHistory),
      prioritas: data.prioritas || 'Sedang',
      tanggal: formatWaktuLaporWib(now),
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });

  return {
    success: true,
    time: new Date().toISOString(),
    message: 'Laporan fasilitas berhasil ditambahkan ke database',
    product: mapLaporanRowToProduct(created)
  };
}

export async function updateProduct(id: number, data: ProductMutationPayload) {
  const actor = await requireSuperAdminAccess();
  const existing = await prisma.laporan.findUnique({ where: { seq_id: id } });
  if (!existing) {
    return {
      success: false,
      time: new Date().toISOString(),
      message: `Laporan #${id} tidak ditemukan`
    };
  }

  const now = Date.now();
  const currentStatus = normalizeReportStatus(existing.status);
  const updateData: Record<string, unknown> = {
    updated_at: BigInt(now)
  };
  if (data.name !== undefined) updateData.judul = data.name;
  if (data.category !== undefined) updateData.kategori = data.category;
  if (data.description !== undefined) updateData.deskripsi = data.description;
  if (data.prioritas !== undefined) updateData.prioritas = data.prioritas;
  if (data.teknisiNama !== undefined) updateData.teknisi_nama = data.teknisiNama;
  if (data.alasanPenolakan !== undefined) updateData.alasan_penolakan = data.alasanPenolakan;

  if (data.status !== undefined) {
    const nextStatus = normalizeReportStatus(data.status);
    const reason = data.alasanPenolakan?.trim() || '';
    const targetTeknisi = data.teknisiNama ?? existing.teknisi_nama;

    const check = validateStatusTransition({
      currentStatus,
      nextStatus,
      actorRole: 'super_admin',
      reason,
      teknisiNama: targetTeknisi
    });

    if (!check.valid) {
      return {
        success: false,
        time: new Date().toISOString(),
        message: check.error || 'Transisi status tidak diizinkan.'
      };
    }

    updateData.status = nextStatus;
    const history = parseStatusHistory(existing.status_history);
    history.push(
      createStatusHistoryEntry({
        actor: actor.nama,
        actorRole: 'super_admin',
        fromStatus: currentStatus,
        toStatus: nextStatus,
        catatan:
          reason ||
          (nextStatus === 'DITUGASKAN'
            ? `SuperAdmin menugaskan laporan ke ${targetTeknisi}.`
            : undefined),
        timestampMs: now
      })
    );
    updateData.status_history = JSON.stringify(history);
  }

  const updated = await prisma.laporan.update({
    where: { seq_id: id },
    data: updateData
  });

  return {
    success: true,
    time: new Date().toISOString(),
    message: 'Laporan fasilitas berhasil diperbarui di database',
    product: mapLaporanRowToProduct(updated)
  };
}

export async function deleteProduct(id: number) {
  await requireSuperAdminAccess();
  const existing = await prisma.laporan.findUnique({ where: { seq_id: id } });
  if (!existing) {
    return {
      success: false,
      time: new Date().toISOString(),
      message: `Laporan #${id} tidak ditemukan`
    };
  }

  await prisma.laporan.delete({ where: { seq_id: id } });

  return {
    success: true,
    time: new Date().toISOString(),
    message: 'Laporan fasilitas berhasil dihapus dari database'
  };
}
