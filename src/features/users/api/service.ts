'use server';

import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/server-session';
import { hashPassword } from '@/lib/auth/crypto';
import { fakeUsers, type User as TableUser } from '@/constants/mock-api-users';
import type { UserFilters, UsersResponse, UserMutationPayload } from './types';

async function requireSuperAdmin() {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'super_admin') {
    throw new Error('Akses ditolak: hanya Super Admin yang diizinkan mengelola data pengguna.');
  }
  return actor;
}

function roleDbToLabel(role: string): string {
  switch (role) {
    case 'super_admin':
      return 'Admin Sarpras';
    case 'pimpinan':
      return 'Pimpinan';
    case 'teknisi':
      return 'Teknisi Sarpras & Sipil';
    case 'pelapor':
    default:
      return 'Pelapor (Mahasiswa)';
  }
}

function roleLabelToDb(label: string): string {
  const lower = label.toLowerCase();
  if (lower.includes('admin')) return 'super_admin';
  if (lower.includes('pimpinan')) return 'pimpinan';
  if (lower.includes('teknisi')) return 'teknisi';
  return 'pelapor';
}

function splitName(fullName: string): { first_name: string; last_name: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return { first_name: parts[0] || 'User', last_name: '' };
  return { first_name: parts[0], last_name: parts.slice(1).join(' ') };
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

export async function getUsers(filters: UserFilters): Promise<UsersResponse> {
  await requireSuperAdmin();
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const offset = (page - 1) * limit;

  try {
    const roleLabels = cleanFilterValue(filters.roles);
    const search = cleanSearchValue(filters.search);

    const where: Record<string, unknown> = {};
    if (roleLabels.length > 0) {
      const dbRoles = Array.from(new Set(roleLabels.map(roleLabelToDb)));
      where.role = { in: dbRoles };
    }
    if (search) {
      where.OR = [
        { nama: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { nomor_identitas: { contains: search, mode: 'insensitive' } },
        { nama_prodi: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [total, rows] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit
      })
    ]);

    const users: TableUser[] = rows.map((u, idx) => {
      const { first_name, last_name } = splitName(u.nama);
      return {
        id: offset + idx + 1,
        first_name,
        last_name,
        email: u.email,
        phone: u.nomor_hp || '-',
        status: u.status === 'aktif' ? 'Active' : 'Inactive',
        role: roleDbToLabel(u.role),
        nim: u.nomor_identitas || undefined,
        prodi: u.nama_prodi || undefined,
        created_at: new Date(Number(u.created_at)).toISOString(),
        updated_at: new Date(Number(u.updated_at)).toISOString()
      };
    });

    return {
      success: true,
      time: new Date().toISOString(),
      message: 'Data pengguna dari Supabase PostgreSQL',
      total_users: total,
      offset,
      limit,
      users
    };
  } catch {
    return fakeUsers.getUsers(filters);
  }
}

export async function createUser(data: UserMutationPayload) {
  await requireSuperAdmin();
  const now = Date.now();
  const fullName = `${data.first_name} ${data.last_name}`.trim();
  const email = data.email.trim().toLowerCase();
  const passwordHash = await hashPassword('KalibraUNJ2026!');

  const created = await prisma.user.create({
    data: {
      nama: fullName || 'Pengguna Baru',
      email,
      nomor_hp: data.phone || null,
      role: roleLabelToDb(data.role),
      status: data.status?.toLowerCase() === 'inactive' ? 'nonaktif' : 'aktif',
      password_hash: passwordHash,
      nama_pt: 'Universitas Negeri Jakarta',
      must_change_password: true,
      failed_login_count: 0,
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });

  const { first_name, last_name } = splitName(created.nama);
  return {
    success: true,
    time: new Date().toISOString(),
    message: 'Pengguna berhasil ditambahkan ke database',
    user: {
      id: 1,
      first_name,
      last_name,
      email: created.email,
      phone: created.nomor_hp || '-',
      status: created.status === 'aktif' ? 'Active' : 'Inactive',
      role: roleDbToLabel(created.role),
      created_at: new Date(Number(created.created_at)).toISOString(),
      updated_at: new Date(Number(created.updated_at)).toISOString()
    }
  };
}

export async function updateUser(id: number, data: UserMutationPayload) {
  await requireSuperAdmin();
  const email = data.email?.trim().toLowerCase();
  if (!email) {
    return fakeUsers.updateUser(id, data);
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    return {
      success: false,
      time: new Date().toISOString(),
      message: `Pengguna dengan email ${email} tidak ditemukan`
    };
  }

  const fullName = `${data.first_name} ${data.last_name}`.trim();
  const updated = await prisma.user.update({
    where: { id: existing.id },
    data: {
      nama: fullName || existing.nama,
      nomor_hp: data.phone || existing.nomor_hp,
      role: roleLabelToDb(data.role),
      status: data.status?.toLowerCase() === 'inactive' ? 'nonaktif' : 'aktif',
      updated_at: BigInt(Date.now())
    }
  });

  return {
    success: true,
    time: new Date().toISOString(),
    message: 'Pengguna berhasil diperbarui di database',
    user: updated
  };
}

export async function deleteUser(id: number) {
  await requireSuperAdmin();
  const rows = await prisma.user.findMany({
    orderBy: { created_at: 'desc' },
    skip: Math.max(0, id - 1),
    take: 1
  });
  const target = rows[0];
  if (!target) {
    return {
      success: false,
      time: new Date().toISOString(),
      message: `Pengguna #${id} tidak ditemukan`
    };
  }

  if (target.role === 'super_admin') {
    return {
      success: false,
      time: new Date().toISOString(),
      message: 'Akun Super Admin tidak dapat dihapus.'
    };
  }

  await prisma.user.delete({ where: { id: target.id } });
  return {
    success: true,
    time: new Date().toISOString(),
    message: 'Pengguna berhasil dihapus dari database'
  };
}
