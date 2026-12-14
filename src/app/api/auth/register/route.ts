export const runtime = 'nodejs';

import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { createServerSession, SESSION_COOKIE_NAME } from '@/lib/auth/server-session';
import { ROLE_COOKIE_NAME } from '@/lib/auth/constants';
import { checkIpRateLimit, getClientIp } from '@/lib/auth/rate-limiter';
import { hashPassword, generateUUID } from '@/lib/auth/crypto';
import { validasiSesuaiJenis, type JenisIdentitas } from '@/lib/validasi-identitas';
import { bacaOpsiNimDariEnv } from '@/lib/opsi-identitas';
import { validasiNamaLengkap } from '@/lib/validasi-nama';
import { validasiEmailCivitasUnj } from '@/lib/validasi-email-unj';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateCheck = await checkIpRateLimit(ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { ok: false, kode: 'RATE_LIMIT', alasan: 'Terlalu banyak permintaan. Coba lagi sebentar.' },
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
    const nomorHp = typeof body.nomor_hp === 'string' ? body.nomor_hp.trim() : '';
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

    // 3. Nomor sudah terdaftar -> 409
    const existingNomor = await prisma.user.findFirst({
      where: { nomor_identitas: nomor }
    });
    if (existingNomor) {
      return NextResponse.json(
        { ok: false, kode: 'SUDAH_TERDAFTAR', alasan: 'Nomor ini sudah terdaftar. Silakan masuk.' },
        { status: 409 }
      );
    }

    if (email) {
      const existingEmail = await prisma.user.findFirst({
        where: { email }
      });
      if (existingEmail) {
        return NextResponse.json(
          { ok: false, kode: 'EMAIL_SUDAH_TERDAFTAR', alasan: 'Email ini sudah terdaftar.' },
          { status: 409 }
        );
      }
    }

    // 4. Verifikasi Kode OTP WAJIB (cegah bypass registrasi tanpa verifikasi kepemilikan email)
    const rawOtp = typeof body.otp === 'string' ? body.otp.trim() : '';
    if (!rawOtp || !/^\d{6}$/.test(rawOtp)) {
      return NextResponse.json(
        {
          ok: false,
          kode: 'OTP_WAJIB',
          alasan: 'Kode OTP verifikasi 6 digit wajib diisi untuk menyelesaikan pendaftaran.'
        },
        { status: 422 }
      );
    }

    const otpNow = Date.now();
    const tokenKey = `reg:${email}`;
    const validToken = await prisma.passwordResetToken.findFirst({
      where: {
        email: tokenKey,
        otp_code: rawOtp,
        expires_at: { gt: BigInt(otpNow) }
      }
    });

    if (!validToken) {
      return NextResponse.json(
        {
          ok: false,
          kode: 'OTP_INVALID',
          alasan: 'Kode OTP verifikasi salah atau sudah kedaluwarsa. Silakan periksa kembali email Anda.'
        },
        { status: 422 }
      );
    }

    // Hapus token setelah berhasil diverifikasi (one-time use)
    await prisma.passwordResetToken.deleteMany({
      where: { email: tokenKey }
    }).catch(() => {});

    const now = Date.now();
    const passwordHash = await hashPassword(password);
    const newUserId = generateUUID();

    let newUser;
    try {
      newUser = await prisma.user.create({
        data: {
          id: newUserId,
          nama,
          email,
          nomor_identitas: nomor,
          jenis_identitas: jenis,
          password_hash: passwordHash,
          role: 'pelapor',
          status: 'aktif',
          nama_pt: 'Universitas Negeri Jakarta',
          nama_prodi: undefined,
          nomor_hp: nomorHp,
          must_change_password: false,
          failed_login_count: 0,
          locked_until: null,
          last_login_at: BigInt(now),
          created_at: BigInt(now),
          updated_at: BigInt(now)
        }
      });
    } catch (e: any) {
      if (e?.code === 'P2002') {
        return NextResponse.json(
          { ok: false, kode: 'SUDAH_TERDAFTAR', alasan: 'Nomor ini sudah terdaftar. Silakan masuk.' },
          { status: 409 }
        );
      }
      throw e;
    }

    const userAgent = req.headers.get('user-agent') || '';
    const sessionData = await createServerSession(newUser.id, false, ip, userAgent);

    const response = NextResponse.json({
      ok: true,
      status: 'success',
      data: {
        id: newUser.id,
        nama: newUser.nama,
        nomor_identitas: newUser.nomor_identitas,
        destination: '/pelapor/dashboard',
        message: 'Registrasi berhasil!'
      }
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: sessionData.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: sessionData.maxAgeSeconds
    });
    response.cookies.set({
      name: ROLE_COOKIE_NAME,
      value: newUser.role,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: sessionData.maxAgeSeconds
    });

    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, kode: 'SERVER_ERROR', alasan: 'Terjadi kesalahan server saat memproses registrasi.' },
      { status: 500 }
    );
  }
}
