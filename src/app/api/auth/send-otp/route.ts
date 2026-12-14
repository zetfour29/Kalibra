export const runtime = 'nodejs';

import { NextResponse, NextRequest } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/db';
import { checkIpRateLimit, getClientIp } from '@/lib/auth/rate-limiter';
import { sanitizeInput } from '@/lib/security';
import { sendPasswordResetOtpEmail } from '@/lib/email/resend';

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
        { status: 'error', message: 'Terlalu banyak permintaan. Mohon tunggu beberapa saat.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawEmail = typeof body.email === 'string' ? body.email : '';
    const rawNomor = typeof body.nomor === 'string' ? body.nomor : '';
    const rawNama = typeof body.nama === 'string' ? body.nama : '';
    const rawIdentifier =
      rawEmail || rawNomor || (typeof body.identifier === 'string' ? body.identifier : '');

    const identifier = sanitizeInput(rawIdentifier).trim().toLowerCase();
    const cleanEmail = sanitizeInput(rawEmail).trim().toLowerCase();
    const cleanNomor = sanitizeInput(rawNomor).trim();
    const cleanNama = sanitizeInput(rawNama).trim();

    if (!identifier && !cleanEmail && !cleanNomor) {
      return NextResponse.json(
        { status: 'error', message: 'Email atau nomor identitas wajib diisi.' },
        { status: 400 }
      );
    }

    const nimMatch = (cleanNomor || identifier).match(/\d{8,18}/);
    const extractedNim = nimMatch ? nimMatch[0] : null;
    const isEmail = cleanEmail.includes('@') || identifier.includes('@');

    if (!isEmail && !extractedNim) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Masukkan format email yang valid atau nomor identitas (NIM/NIDN/NIP).'
        },
        { status: 400 }
      );
    }

    // 1. Cari pengguna di database Supabase secara fleksibel
    const searchConditions: any[] = [
      { email: cleanEmail || identifier },
      { nomor_identitas: cleanNomor || identifier },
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

    // Proteksi Keamanan: Akun yang belum terdaftar tidak boleh meminta OTP reset sandi
    if (!user) {
      return NextResponse.json(
        {
          status: 'error',
          message:
            'Akun belum terdaftar di sistem KALIBRA. Pengaturan ulang kata sandi hanya berlaku untuk akun yang telah terdaftar.'
        },
        { status: 400 }
      );
    }

    if (user.status === 'nonaktif') {
      return NextResponse.json(
        { status: 'error', message: 'Akun Anda dalam status nonaktif. Silakan hubungi admin Sarpras FT UNJ.' },
        { status: 403 }
      );
    }

    // Proteksi Keamanan (VULN-02): OTP reset kata sandi HANYA BOLEH dikirim ke email resmi user yang tercatat di database
    // Mencegah penyerang memasukkan nomor korban dan email penyerang sendiri untuk mencuri kode OTP
    const isMasked = cleanEmail.includes('*');
    if (cleanEmail && !isMasked && cleanEmail !== user.email.toLowerCase()) {
      return NextResponse.json(
        {
          status: 'error',
          message: 'Alamat email yang dimasukkan tidak cocok dengan akun terdaftar.'
        },
        { status: 400 }
      );
    }

    const targetEmail = user.email.toLowerCase();

    // 2. Generate 6 digit OTP acak
    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const now = Date.now();
    const expiresAt = now + 10 * 60 * 1000; // 10 menit

    // 3. Simpan OTP ke tabel database PostgreSQL HANYA untuk identitas resmi user
    const emailsToSave = Array.from(
      new Set(
        [
          targetEmail,
          user.nomor_identitas,
          user.nomor_identitas ? `${user.nomor_identitas}@mhs.unj.ac.id` : null,
          user.nomor_identitas ? `${user.nomor_identitas}@unj.ac.id` : null
        ].filter(Boolean) as string[]
      )
    );

    await prisma.passwordResetToken.deleteMany({
      where: {
        email: { in: emailsToSave }
      }
    });

    for (const emailItem of emailsToSave) {
      await prisma.passwordResetToken.create({
        data: {
          email: emailItem,
          otp_code: otpCode,
          expires_at: BigInt(expiresAt),
          created_at: BigInt(now)
        }
      });
    }

    // 4. Kirim email melalui Resend langsung ke email pengguna
    const emailResult = await sendPasswordResetOtpEmail({
      to: targetEmail,
      otpCode,
      nama: cleanNama || user?.nama
    });

    if (!emailResult.success) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(
          `[SEND_OTP_NOTICE] Resend belum bisa mengirim email ke ${maskEmail(targetEmail)} (${emailResult.error}).`
        );
      } else {
        return NextResponse.json(
          {
            status: 'error',
            message: 'Layanan pengiriman email OTP sedang mengalami gangguan. Silakan coba lagi beberapa saat.'
          },
          { status: 503 }
        );
      }
    }

    const infoText = `Kode OTP 6 digit telah dikirim ke ${maskEmail(targetEmail)}. Silakan periksa kotak masuk atau spam email Anda.`;

    return NextResponse.json({
      status: 'success',
      message: infoText,
      data: {
        maskedEmail: maskEmail(targetEmail),
        ...(process.env.NODE_ENV !== 'production' ? { demoOtp: otpCode } : {})
      }
    });
  } catch (error: any) {
    console.error('[API_SEND_OTP_ERROR]:', error);
    return NextResponse.json(
      { status: 'error', message: 'Terjadi kesalahan sistem saat mengirim kode OTP.' },
      { status: 500 }
    );
  }
}

