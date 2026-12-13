export const runtime = 'nodejs';

import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { checkIpRateLimit, getClientIp } from '@/lib/auth/rate-limiter';
import { sanitizeInput } from '@/lib/security';

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const maskedLocal =
    local.length <= 2 ? `${local[0]}***` : `${local.slice(0, 2)}***${local.slice(-1)}`;
  return `${maskedLocal}@${domain}`;
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateCheck = await checkIpRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { status: 'error', message: 'Terlalu banyak permintaan. Mohon tunggu 1 menit.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawIdentifier =
      typeof body.nomor === 'string'
        ? body.nomor
        : typeof body.identifier === 'string'
          ? body.identifier
          : '';

    const identifier = sanitizeInput(rawIdentifier).trim().toLowerCase();

    if (!identifier) {
      return NextResponse.json(
        { status: 'error', message: 'Nomor identitas (NIM/NIDN/NIP) wajib diisi.' },
        { status: 400 }
      );
    }

    const nimMatch = identifier.match(/\d{8,18}/);
    const extractedNim = nimMatch ? nimMatch[0] : null;

    // 1. Cari pengguna di database Supabase (users)
    const searchConditions: any[] = [
      { nomor_identitas: identifier },
      { email: identifier },
      { email: `${identifier}@mhs.unj.ac.id` },
      { email: `${identifier}@unj.ac.id` }
    ];

    if (extractedNim) {
      searchConditions.push(
        { nomor_identitas: extractedNim },
        { email: `${extractedNim}@mhs.unj.ac.id` },
        { email: `${extractedNim}@unj.ac.id` }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: searchConditions
      }
    });

    if (user) {
      if (user.status === 'nonaktif') {
        return NextResponse.json(
          {
            status: 'error',
            message: 'Akun Anda dalam status nonaktif. Silakan hubungi loket Subbagian Umum & Sarana Prasarana FT UNJ.'
          },
          { status: 403 }
        );
      }

      const jenis =
        user.jenis_identitas ||
        (user.nomor_identitas?.length === 18
          ? 'NIP'
          : user.nomor_identitas?.length === 16
            ? 'NUPTK'
            : user.nomor_identitas?.length === 10
              ? 'NIM'
              : 'NIM');

      return NextResponse.json({
        status: 'success',
        found: true,
        source: 'database',
        data: {
          id: user.id,
          nama: user.nama,
          nomor_identitas: user.nomor_identitas || identifier,
          jenis_identitas: jenis,
          nama_pt: user.nama_pt || 'Universitas Negeri Jakarta',
          nama_prodi: user.nama_prodi || 'Civitas Akademika UNJ',
          email: maskEmail(user.email),
          maskedEmail: maskEmail(user.email),
          role: user.role
        }
      });
    }

    return NextResponse.json(
      {
        status: 'error',
        found: false,
        message: 'Data civitas dengan nomor identitas tersebut belum terdaftar.'
      },
      { status: 404 }
    );
  } catch (error: any) {
    console.error('[API_LOOKUP_IDENTITY_ERROR]:', error);
    return NextResponse.json(
      { status: 'error', message: 'Terjadi kesalahan sistem saat mencari identitas akun.' },
      { status: 500 }
    );
  }
}

