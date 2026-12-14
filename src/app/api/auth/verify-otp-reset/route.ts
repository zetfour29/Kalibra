export const runtime = 'nodejs';

import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth/crypto';
import { checkIpRateLimit, getClientIp } from '@/lib/auth/rate-limiter';
import { sanitizeInput } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateCheck = await checkIpRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { status: 'error', message: 'Terlalu banyak percobaan. Mohon tunggu beberapa saat.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawEmail = typeof body.email === 'string' ? body.email : '';
    const rawOtp = typeof body.otp === 'string' ? body.otp : '';
    const rawNomor = typeof body.nomor === 'string' ? body.nomor : '';
    const rawPassword = typeof body.password === 'string' ? body.password : '';
    const rawConfirm = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    const email = sanitizeInput(rawEmail).trim().toLowerCase();
    const otp = sanitizeInput(rawOtp).trim();
    const nomor = sanitizeInput(rawNomor).trim();
    const password = sanitizeInput(rawPassword);
    const confirmPassword = sanitizeInput(rawConfirm);

    if (!email && !nomor) {
      return NextResponse.json(
        { status: 'error', message: 'Email atau nomor identitas wajib diisi.' },
        { status: 400 }
      );
    }

    if (!otp || otp.length !== 6) {
      return NextResponse.json(
        { status: 'error', message: 'Kode OTP 6 digit wajib diisi lengkap.' },
        { status: 400 }
      );
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        { status: 'error', message: 'Kata sandi baru minimal 8 karakter.' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { status: 'error', message: 'Konfirmasi kata sandi tidak cocok.' },
        { status: 400 }
      );
    }

    const now = Date.now();
    const isMaskedEmail = email.includes('*');

    // 1. Cari pengguna target di tabel User terlebih dahulu
    const nimMatch = (nomor || (!isMaskedEmail ? email : '')).match(/\d{8,18}/);
    const extractedNim = nimMatch ? nimMatch[0] : null;

    const userSearchConditions: any[] = [];
    if (nomor) {
      userSearchConditions.push(
        { nomor_identitas: nomor },
        { email: `${nomor}@mhs.unj.ac.id` },
        { email: `${nomor}@unj.ac.id` }
      );
    }
    if (email && !isMaskedEmail) {
      userSearchConditions.push({ email }, { nomor_identitas: email });
    }
    if (extractedNim) {
      userSearchConditions.push(
        { nomor_identitas: extractedNim },
        { email: `${extractedNim}@mhs.unj.ac.id` },
        { email: `${extractedNim}@unj.ac.id` }
      );
    }

    if (userSearchConditions.length === 0) {
      return NextResponse.json(
        { status: 'error', message: 'Identitas akun tidak valid.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: userSearchConditions
      }
    });

    if (!user) {
      return NextResponse.json(
        {
          status: 'error',
          message:
            'Akun belum terdaftar di sistem KALIBRA. Silakan lakukan registrasi akun terlebih dahulu.'
        },
        { status: 400 }
      );
    }

    // Pastikan jika client mengirim email tidak tersensor, email cocok dengan user target
    if (email && !isMaskedEmail && email.includes('@') && email !== user.email.toLowerCase()) {
      return NextResponse.json(
        { status: 'error', message: 'Identitas email tidak cocok dengan akun terdaftar.' },
        { status: 400 }
      );
    }

    // 2. Verifikasi kecocokan OTP HANYA terhadap identitas resmi milik user target (cegah cross-account takeover)
    const userOwnedTokenKeys = Array.from(
      new Set(
        [
          user.email.toLowerCase(),
          user.nomor_identitas,
          user.nomor_identitas ? `${user.nomor_identitas}@mhs.unj.ac.id` : null,
          user.nomor_identitas ? `${user.nomor_identitas}@unj.ac.id` : null
        ].filter(Boolean) as string[]
      )
    );

    const tokenRecord = await prisma.passwordResetToken.findFirst({
      where: {
        email: { in: userOwnedTokenKeys },
        otp_code: otp,
        expires_at: { gt: BigInt(now) }
      }
    });

    if (!tokenRecord) {
      return NextResponse.json(
        { status: 'error', message: 'Kode OTP salah atau sudah kedaluwarsa. Silakan minta kode baru.' },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(password);

    // 3. Perbarui kata sandi pengguna (JANGAN menimpa kolom email) & cabut sesi lama
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password_hash: newHash,
        must_change_password: false,
        failed_login_count: 0,
        locked_until: null,
        updated_at: BigInt(now)
      }
    });

    await prisma.session.deleteMany({
      where: { user_id: user.id }
    }).catch(() => {});

    // 4. Hapus token OTP dari database (one-time use)
    await prisma.passwordResetToken.deleteMany({
      where: {
        email: { in: userOwnedTokenKeys }
      }
    });

    return NextResponse.json({
      status: 'success',
      message: 'Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda.'
    });
  } catch (error: any) {
    console.error('[API_VERIFY_OTP_RESET_ERROR]:', error);
    return NextResponse.json(
      { status: 'error', message: 'Terjadi kesalahan sistem saat memperbarui kata sandi.' },
      { status: 500 }
    );
  }
}

