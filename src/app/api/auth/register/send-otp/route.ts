export const runtime = 'nodejs';

import { NextResponse, NextRequest } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from '@/lib/db';
import { checkIpRateLimit, getClientIp } from '@/lib/auth/rate-limiter';
import { sanitizeInput } from '@/lib/security';
import { validasiSesuaiJenis, type JenisIdentitas } from '@/lib/validasi-identitas';
import { bacaOpsiNimDariEnv } from '@/lib/opsi-identitas';
import { validasiNamaLengkap } from '@/lib/validasi-nama';
import { validasiEmailCivitasUnj } from '@/lib/validasi-email-unj';
import { sendRegisterOtpEmail } from '@/lib/email/resend';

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
        { ok: false, kode: 'RATE_LIMIT', alasan: 'Terlalu banyak permintaan. Mohon tunggu beberapa saat.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawNomor = typeof body.nomor === 'string' ? body.nomor.trim() : '';
    let rawJenis = typeof body.jenis === 'string' ? body.jenis.trim().toUpperCase() : 'NIM';
    if (rawNomor.length === 16) {
      rawJenis = 'NUPTK';
    }
    const jenis = (rawJenis === 'NIDN' || rawJenis === 'NUPTK' ? rawJenis : 'NIM') as JenisIdentitas;

    // 1. Validasi nomor sesuai jenis
    const hasilNomor = validasiSesuaiJenis(jenis, rawNomor, bacaOpsiNimDariEnv());
    if (!hasilNomor.valid) {
      return NextResponse.json(
        { ok: false, kode: hasilNomor.kode, alasan: hasilNomor.alasan },
        { status: 422 }
      );
    }
    const nomor = hasilNomor.nomor;

    // 2. Validasi nama lengkap
    const rawNama = typeof body.nama === 'string' ? body.nama : '';
    const minKata = Number(process.env.NAMA_MIN_KATA) || 2;
    const hasilNama = validasiNamaLengkap(rawNama, { minKata });
    if (!hasilNama.valid) {
      return NextResponse.json(
        { ok: false, kode: hasilNama.kode, alasan: hasilNama.alasan },
        { status: 422 }
      );
    }
    const nama = hasilNama.nama;

    // 3. Validasi email (bisa email pribadi seperti Gmail/Yahoo atau email resmi civitas UNJ)
    const rawEmail = typeof body.email === 'string' && body.email.trim()
      ? body.email.trim().toLowerCase()
      : (jenis === 'NIM' && nomor ? `${nomor}@mhs.unj.ac.id` : '');
    const hasilEmail = validasiEmailCivitasUnj({
      email: rawEmail,
      jenis,
      nomorIdentitas: nomor,
      allowPersonalEmail: true
    });
    if (!hasilEmail.valid) {
      return NextResponse.json(
        { ok: false, kode: hasilEmail.kode, alasan: hasilEmail.alasan },
        { status: 422 }
      );
    }
    const email = hasilEmail.emailNormal!;

    // 4. Validasi password
    const password = typeof body.password === 'string' ? body.password : '';
    const passwordConfirmation = typeof body.password_confirmation === 'string' ? body.password_confirmation : '';

    if (!password || password.length < 8) {
      return NextResponse.json(
        { ok: false, kode: 'PASSWORD_KURANG_PANJANG', alasan: 'Kata sandi minimal 8 karakter.' },
        { status: 422 }
      );
    }

    if (passwordConfirmation && password !== passwordConfirmation) {
      return NextResponse.json(
        { ok: false, kode: 'PASSWORD_MISMATCH', alasan: 'Konfirmasi kata sandi tidak cocok.' },
        { status: 422 }
      );
    }

    // 5. Cek apakah nomor atau email sudah pernah terdaftar
    const existingNomor = await prisma.user.findFirst({
      where: { nomor_identitas: nomor }
    });
    if (existingNomor) {
      return NextResponse.json(
        { ok: false, kode: 'SUDAH_TERDAFTAR', alasan: 'Nomor ini sudah terdaftar. Silakan masuk.' },
        { status: 409 }
      );
    }

    const existingEmail = await prisma.user.findFirst({
      where: { email }
    });
    if (existingEmail) {
      return NextResponse.json(
        { ok: false, kode: 'EMAIL_SUDAH_TERDAFTAR', alasan: 'Email ini sudah terdaftar. Silakan gunakan email lain atau masuk.' },
        { status: 409 }
      );
    }

    // 6. Generate 6 digit OTP acak
    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const now = Date.now();
    const expiresAt = now + 10 * 60 * 1000; // 10 menit
    const tokenKey = `reg:${email}`;

    // Simpan OTP ke tabel password_reset_tokens dengan prefix reg:
    await prisma.passwordResetToken.deleteMany({
      where: { email: tokenKey }
    }).catch(() => {});

    await prisma.passwordResetToken.create({
      data: {
        email: tokenKey,
        otp_code: otpCode,
        expires_at: BigInt(expiresAt),
        created_at: BigInt(now)
      }
    });

    // 7. Kirim email OTP melalui Resend langsung ke email yang diinput pendaftar
    const emailResult = await sendRegisterOtpEmail({
      to: email,
      otpCode,
      nama
    });

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[REGISTER_OTP] Kode OTP Verifikasi Registrasi untuk ${maskEmail(email)}: ${otpCode}`);
    }

    if (!emailResult.success) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(
          `[REGISTER_OTP_NOTICE] Resend belum bisa mengirim email ke ${maskEmail(email)} (${emailResult.error}).`
        );
      } else {
        return NextResponse.json(
          {
            ok: false,
            kode: 'EMAIL_SERVICE_UNAVAILABLE',
            alasan: 'Layanan pengiriman email OTP sedang mengalami gangguan. Silakan coba lagi beberapa saat.'
          },
          { status: 503 }
        );
      }
    }

    const message = `Kode OTP verifikasi telah dikirim ke ${maskEmail(email)}. Silakan periksa kotak masuk atau spam email Anda.`;

    return NextResponse.json({
      ok: true,
      status: 'success',
      message,
      data: {
        email,
        sentTo: email,
        maskedEmail: maskEmail(email),
        ...(process.env.NODE_ENV !== 'production' ? { demoOtp: otpCode } : {})
      }
    });
  } catch (err: any) {
    console.error('[API_REGISTER_SEND_OTP_ERROR]:', err);
    return NextResponse.json(
      { ok: false, kode: 'SERVER_ERROR', alasan: 'Terjadi kesalahan sistem saat mengirim kode OTP verifikasi.' },
      { status: 500 }
    );
  }
}

