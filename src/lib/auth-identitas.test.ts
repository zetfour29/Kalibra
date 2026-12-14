import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  validasiNim,
  validasiNidn,
  validasiNuptk,
  bentukNomorValid,
  validasiSesuaiJenis,
} from './validasi-identitas';
import { validasiNamaLengkap } from './validasi-nama';
import { validasiEmailCivitasUnj, buatSaranEmailMahasiswa } from './validasi-email-unj';
import { samarkanNama, namaUntukPopup } from './nama-tampil';
import { GET } from '@/app/api/auth/cek-identitas/route';
import { resetCekIdentitasRateLimit } from '@/lib/auth/cek-identitas-limiter';
import { POST as registerHandler } from '@/app/api/auth/register/route';
import { POST as sendRegisterOtpHandler } from '@/app/api/auth/register/send-otp/route';
import { POST as resetPasswordHandler } from '@/app/api/auth/reset-password/route';
import { POST as sendOtpHandler } from '@/app/api/auth/send-otp/route';
import { POST as changePasswordHandler } from '@/app/api/auth/change-password/route';
import { generateRegisterVerificationEmailHtml } from '@/lib/email/resend';
import { prisma } from '@/lib/db';
import { validateSessionToken } from '@/lib/auth/server-session';
import { verifyPassword } from '@/lib/auth/crypto';
import { NextRequest } from 'next/server';

vi.mock('@/lib/db', () => ({
  prisma: {
    user: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    rateLimit: {
      deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
      upsert: vi.fn().mockResolvedValue({ count: 1, reset_at: BigInt(Date.now() + 60000) }),
      update: vi.fn().mockResolvedValue({ count: 1 }),
    },
    passwordResetToken: {
      findFirst: vi.fn(),
      deleteMany: vi.fn().mockResolvedValue({ count: 0 }),
      create: vi.fn().mockResolvedValue({ id: 'token-123' }),
    },
  },
}));

vi.mock('@/lib/auth/server-session', () => ({
  createServerSession: vi.fn().mockResolvedValue({
    token: 'mock-session-token-12345',
    maxAgeSeconds: 86400,
  }),
  validateSessionToken: vi.fn(),
  SESSION_COOKIE_NAME: 'kalibra_session',
}));

vi.mock('@/lib/auth/crypto', () => ({
  hashPassword: vi.fn().mockResolvedValue('mocked-hash'),
  verifyPassword: vi.fn(),
  generateUUID: vi.fn().mockReturnValue('mocked-uuid-1234'),
}));

vi.mock('@/lib/auth/rate-limiter', () => ({
  checkIpRateLimit: vi.fn().mockResolvedValue({ allowed: true, retryAfterSeconds: 0 }),
  getClientIp: vi.fn().mockReturnValue('127.0.0.1'),
}));

vi.mock('@/lib/email/resend', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/email/resend')>();
  return {
    ...actual,
    sendPasswordResetOtpEmail: vi.fn().mockResolvedValue({ success: true }),
    sendRegisterOtpEmail: vi.fn().mockResolvedValue({ success: true }),
  };
});

describe('1. Validasi NIM Mahasiswa UNJ', () => {
  it('menerima NIM valid 10 digit dengan angkatan dalam rentang', () => {
    // 12345 = prodi, 25 = angkatan 2025, 001 = urut
    const res = validasiNim('1234525001', { tahunSekarang: 2026, angkatanMin: 2010 });
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.nomor).toBe('1234525001');
      expect(res.struktur?.kodeProdi).toBe('12345');
      expect(res.struktur?.angkatan).toBe(2025);
      expect(res.struktur?.urut).toBe('001');
    }
  });

  it('menolak NIM dengan panjang 9 atau 11 digit', () => {
    const res9 = validasiNim('123452500');
    expect(res9.valid).toBe(false);
    if (!res9.valid) expect(res9.kode).toBe('PANJANG_TIDAK_SESUAI');

    const res11 = validasiNim('12345250001');
    expect(res11.valid).toBe(false);
    if (!res11.valid) expect(res11.kode).toBe('PANJANG_TIDAK_SESUAI');
  });

  it('menolak huruf, spasi, atau strip', () => {
    expect(validasiNim('123452500A').valid).toBe(false);
    expect(validasiNim('12345 25001').valid).toBe(false);
    expect(validasiNim('12345-25001').valid).toBe(false);
  });

  it('menolak angkatan di masa depan atau terlalu lampau', () => {
    // Angkatan 2099
    const masaDepan = validasiNim('1234599001', { tahunSekarang: 2026 });
    expect(masaDepan.valid).toBe(false);
    if (!masaDepan.valid) expect(masaDepan.kode).toBe('NIM_ANGKATAN_TIDAK_VALID');

    // Angkatan 2005 (kurang dari default angkatanMin 2010)
    const lampau = validasiNim('1234505001', { tahunSekarang: 2026, angkatanMin: 2010 });
    expect(lampau.valid).toBe(false);
    if (!lampau.valid) expect(lampau.kode).toBe('NIM_ANGKATAN_TIDAK_VALID');
  });

  it('menolak nomor urut 000', () => {
    const res = validasiNim('1234525000', { tahunSekarang: 2026 });
    expect(res.valid).toBe(false);
    if (!res.valid) expect(res.kode).toBe('NIM_URUT_TIDAK_VALID');
  });

  it('menolak digit yang sama semua', () => {
    const res = validasiNim('1111111111');
    expect(res.valid).toBe(false);
    if (!res.valid) expect(res.kode).toBe('ANGKA_SAMA_SEMUA');
  });

  it('menerapkan filter kodeProdiValid jika diisi', () => {
    const opsi = { kodeProdiValid: ['15196', '13136'] };
    // Prodi 15196 -> lolos
    expect(validasiNim('1519625001', opsi).valid).toBe(true);
    // Prodi 99999 -> ditolak
    const gagal = validasiNim('9999925001', opsi);
    expect(gagal.valid).toBe(false);
    if (!gagal.valid) expect(gagal.kode).toBe('NIM_PRODI_TIDAK_DIKENAL');
  });
});

describe('2. Validasi NIDN & NUPTK', () => {
  it('validasiNidn: 10 digit lolos, 9 digit ditolak', () => {
    expect(validasiNidn('0021047506').valid).toBe(true);
    const gagal = validasiNidn('002104750');
    expect(gagal.valid).toBe(false);
    if (!gagal.valid) expect(gagal.kode).toBe('PANJANG_TIDAK_SESUAI');
  });

  it('validasiNuptk: 16 digit lolos, 15 digit dan angka sama semua ditolak', () => {
    expect(validasiNuptk('2260773674130293').valid).toBe(true);

    const pendek = validasiNuptk('226077367413029');
    expect(pendek.valid).toBe(false);
    if (!pendek.valid) expect(pendek.kode).toBe('PANJANG_TIDAK_SESUAI');

    const sama = validasiNuptk('9999999999999999');
    expect(sama.valid).toBe(false);
    if (!sama.valid) expect(sama.kode).toBe('ANGKA_SAMA_SEMUA');
  });

  it('validasiSesuaiJenis mendelegasikan secara tepat', () => {
    expect(validasiSesuaiJenis('NIM', '1234525001').valid).toBe(true);
    expect(validasiSesuaiJenis('NIDN', '0021047506').valid).toBe(true);
    expect(validasiSesuaiJenis('NUPTK', '2260773674130293').valid).toBe(true);
  });
});

describe('3. Validasi Ringan Bentuk Nomor (bentukNomorValid)', () => {
  it('menolak panjang 9 dan 11 digit dengan PANJANG_TIDAK_SESUAI', () => {
    const res9 = bentukNomorValid('123456789');
    expect(res9.ok).toBe(false);
    if (!res9.ok) expect(res9.kode).toBe('PANJANG_TIDAK_SESUAI');

    const res11 = bentukNomorValid('12345678901');
    expect(res11.ok).toBe(false);
    if (!res11.ok) expect(res11.kode).toBe('PANJANG_TIDAK_SESUAI');
  });

  it('menerima panjang 10 digit dan 16 digit angka valid', () => {
    expect(bentukNomorValid('1234525001').ok).toBe(true);
    expect(bentukNomorValid('2260773674130293').ok).toBe(true);
  });
});

describe('4. Validasi Nama Lengkap (validasiNamaLengkap)', () => {
  it('menerima nama valid dan melakukan normalisasi kapitalisasi', () => {
    const res1 = validasiNamaLengkap('Budi Santoso');
    expect(res1.valid).toBe(true);
    if (res1.valid) expect(res1.nama).toBe('Budi Santoso');

    const res2 = validasiNamaLengkap('SITI NURHALIZA');
    expect(res2.valid).toBe(true);
    if (res2.valid) expect(res2.nama).toBe('Siti Nurhaliza');

    const res3 = validasiNamaLengkap('Ni Made Ayu Lestari');
    expect(res3.valid).toBe(true);
    if (res3.valid) expect(res3.nama).toBe('Ni Made Ayu Lestari');

    const res4 = validasiNamaLengkap("Dewi O'Neil");
    expect(res4.valid).toBe(true);
    if (res4.valid) expect(res4.nama).toBe("Dewi O'Neil");
  });

  it('menolak nama 1 kata (MINIMAL_DUA_KATA)', () => {
    const res = validasiNamaLengkap('Budi');
    expect(res.valid).toBe(false);
    if (!res.valid) expect(res.kode).toBe('MINIMAL_DUA_KATA');
  });

  it('menolak kata satu huruf (KATA_TERLALU_PENDEK)', () => {
    const res = validasiNamaLengkap('B Santoso');
    expect(res.valid).toBe(false);
    if (!res.valid) expect(res.kode).toBe('KATA_TERLALU_PENDEK');
  });

  it('menolak karakter tanda baca, titik, koma, angka (KARAKTER_TIDAK_VALID)', () => {
    expect(validasiNamaLengkap('M. Ridho').valid).toBe(false);
    expect(validasiNamaLengkap('Budi S.Kom').valid).toBe(false);
    expect(validasiNamaLengkap('Budi123 Santoso').valid).toBe(false);
  });

  it('menolak singkatan nama atau gelar akademik (SINGKATAN_ATAU_GELAR)', () => {
    expect(validasiNamaLengkap('Muh Rizki').valid).toBe(false);
    expect(validasiNamaLengkap('Mhd Rizki').valid).toBe(false);
    expect(validasiNamaLengkap('Dr Budi').valid).toBe(false);
  });

  it('menolak kata tanpa vokal atau huruf berulang (KATA_TIDAK_WAJAR)', () => {
    expect(validasiNamaLengkap('Rdh Prtm').valid).toBe(false);
    expect(validasiNamaLengkap('aaa bbb').valid).toBe(false);
  });

  it('menolak kata placeholder (NAMA_TIDAK_WAJAR)', () => {
    expect(validasiNamaLengkap('test user').valid).toBe(false);
  });
});

describe('5. Penyamaran Nama (samarkanNama & namaUntukPopup)', () => {
  it('menyamarkan nama sesuai spesifikasi', () => {
    expect(samarkanNama('Ahmad Fahmi Fadillah')).toBe('Ahmad F. F.');
    expect(namaUntukPopup('Ahmad Fahmi Fadillah', 'samar')).toBe('Ahmad F. F.');
    expect(namaUntukPopup('Ahmad Fahmi Fadillah', 'penuh')).toBe('Ahmad Fahmi Fadillah');
  });
});

describe('6. Endpoint Cek Identitas (/api/auth/cek-identitas)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetCekIdentitasRateLimit();
    delete process.env.NAMA_POPUP_MODE;
    delete process.env.RATE_LIMIT_PER_MINUTE;
  });

  it('nomor ada di DB -> mengembalikan terdaftar:true dan nama dari DB', async () => {
    (prisma.user.findFirst as any).mockResolvedValueOnce({
      nama: 'Budi Santoso',
      jenis_identitas: 'NIM',
      nama_prodi: 'Sistem Informasi',
    });

    const req = new NextRequest('http://localhost:3000/api/auth/cek-identitas?nomor=1234525001');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.terdaftar).toBe(true);
    expect(data.nama).toBe('Budi Santoso');
    expect(data.jenis).toBe('NIM');
    expect(data.nama_prodi).toBe('Sistem Informasi');
  });

  it('nomor valid tapi tidak ada di DB -> terdaftar:false TANPA field nama', async () => {
    (prisma.user.findFirst as any).mockResolvedValueOnce(null);

    const req = new NextRequest('http://localhost:3000/api/auth/cek-identitas?nomor=1234525001');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.terdaftar).toBe(false);
    expect(data.nama).toBeUndefined();
  });

  it('nomor 9 digit -> ditolak 422 PANJANG_TIDAK_SESUAI', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/cek-identitas?nomor=123456789');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(422);
    expect(data.ok).toBe(false);
    expect(data.kode).toBe('PANJANG_TIDAK_SESUAI');
  });

  it('database error -> 503 tanpa membocorkan nama', async () => {
    (prisma.user.findFirst as any).mockRejectedValueOnce(new Error('DB Connection Timeout'));

    const req = new NextRequest('http://localhost:3000/api/auth/cek-identitas?nomor=1234525001');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(503);
    expect(data.ok).toBe(false);
    expect(data.kode).toBe('SERVER_ERROR');
    expect(data.nama).toBeUndefined();
  });

  it('mode samar menyamarkan nama jika NAMA_POPUP_MODE=samar', async () => {
    process.env.NAMA_POPUP_MODE = 'samar';
    (prisma.user.findFirst as any).mockResolvedValueOnce({
      nama: 'Ahmad Fahmi Fadillah',
      jenis_identitas: 'NIM',
    });

    const req = new NextRequest('http://localhost:3000/api/auth/cek-identitas?nomor=1234525001');
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.nama).toBe('Ahmad F. F.');
  });

  it('lewat batas limit request -> 429 RATE_LIMIT', async () => {
    process.env.RATE_LIMIT_PER_MINUTE = '2';

    const req1 = new NextRequest('http://localhost:3000/api/auth/cek-identitas?nomor=1234525001', {
      headers: { 'x-forwarded-for': '192.168.1.100' },
    });
    (prisma.user.findFirst as any).mockResolvedValue({ nama: 'Civitas UNJ', jenis_identitas: 'NIM' });

    await GET(req1);
    await GET(req1);

    const req3 = new NextRequest('http://localhost:3000/api/auth/cek-identitas?nomor=1234525001', {
      headers: { 'x-forwarded-for': '192.168.1.100' },
    });
    const res3 = await GET(req3);
    expect(res3.status).toBe(429);
    const data3 = await res3.json();
    expect(data3.kode).toBe('RATE_LIMIT');
  });
});

describe('7. Registrasi Pengguna Manual (/api/auth/register)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('nama singkatan/gelar ditolak 422', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234525001',
        nama: 'Dr Budi',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await registerHandler(req);
    const data = await res.json();
    expect(res.status).toBe(422);
    expect(data.kode).toBe('SINGKATAN_ATAU_GELAR');
  });

  it('NIM salah struktur (angkatan masa depan) ditolak 422', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234599001',
        nama: 'Budi Santoso',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await registerHandler(req);
    const data = await res.json();
    expect(res.status).toBe(422);
    expect(data.kode).toBe('NIM_ANGKATAN_TIDAK_VALID');
  });

  it('nomor sudah ada di database -> 409 SUDAH_TERDAFTAR', async () => {
    (prisma.user.findFirst as any).mockResolvedValueOnce({
      id: 'existing-user-id',
      nomor_identitas: '1234525001',
    });

    const req = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234525001',
        nama: 'Budi Santoso',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await registerHandler(req);
    const data = await res.json();
    expect(res.status).toBe(409);
    expect(data.kode).toBe('SUDAH_TERDAFTAR');
  });

  it('menolak registrasi langsung tanpa kode OTP (422 OTP_WAJIB)', async () => {
    (prisma.user.findFirst as any).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234525001',
        nama: 'SITI NURHALIZA',
        email: 'siti_1234525001@mhs.unj.ac.id',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await registerHandler(req);
    const data = await res.json();
    expect(res.status).toBe(422);
    expect(data.kode).toBe('OTP_WAJIB');
  });

  it('sukses menyimpan nama hasil normalisasi kapitalisasi dengan OTP valid', async () => {
    (prisma.user.findFirst as any).mockResolvedValue(null);
    (prisma.passwordResetToken.findFirst as any).mockResolvedValueOnce({
      id: 'tok-norm-1',
      email: 'reg:siti_1234525001@mhs.unj.ac.id',
      otp_code: '654321',
      expires_at: BigInt(Date.now() + 600_000),
    });
    (prisma.user.create as any).mockResolvedValueOnce({
      id: 'new-user-123',
      nama: 'Siti Nurhaliza',
      nomor_identitas: '1234525001',
      role: 'pelapor',
    });

    const req = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234525001',
        nama: 'SITI NURHALIZA',
        email: 'siti_1234525001@mhs.unj.ac.id',
        password: 'Password123!',
        password_confirmation: 'Password123!',
        otp: '654321',
      }),
    });

    const res = await registerHandler(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);

    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          nama: 'Siti Nurhaliza',
          nomor_identitas: '1234525001',
        }),
      })
    );
  });
});

describe('8. Alur Verifikasi Email & OTP Pendaftaran', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('template email pendaftaran memiliki format identik dan teks khusus pendaftaran', () => {
    const html = generateRegisterVerificationEmailHtml({
      otpCode: '654321',
      nama: 'Budi Santoso',
    });

    expect(html).toContain('654321');
    expect(html).toContain('Verifikasi Pendaftaran Akun');
    expect(html).toContain('Budi Santoso');
    expect(html).toContain('Biro Pengelolaan Umum UNJ');
    expect(html).toContain('10 menit');
  });

  it('send-otp menolak nomor identitas yang tidak valid', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/register/send-otp', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '12345',
        nama: 'Budi Santoso',
        email: 'budi_1234525001@mhs.unj.ac.id',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await sendRegisterOtpHandler(req);
    const data = await res.json();
    expect(res.status).toBe(422);
    expect(data.kode).toBe('PANJANG_TIDAK_SESUAI');
  });

  it('send-otp sukses mengirim kode dan menyimpan token dengan prefix reg:', async () => {
    (prisma.user.findFirst as any).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/auth/register/send-otp', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234525001',
        nama: 'Budi Santoso',
        email: 'budi_1234525001@mhs.unj.ac.id',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await sendRegisterOtpHandler(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);

    expect(prisma.passwordResetToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'reg:budi_1234525001@mhs.unj.ac.id',
        }),
      })
    );
  });

  it('registrasi dengan kode OTP salah ditolak 422 OTP_INVALID', async () => {
    (prisma.user.findFirst as any).mockResolvedValue(null);
    (prisma.passwordResetToken.findFirst as any).mockResolvedValue(null);

    const req = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234525001',
        nama: 'Budi Santoso',
        email: 'budi_1234525001@mhs.unj.ac.id',
        password: 'Password123!',
        password_confirmation: 'Password123!',
        otp: '999999',
      }),
    });

    const res = await registerHandler(req);
    const data = await res.json();
    expect(res.status).toBe(422);
    expect(data.kode).toBe('OTP_INVALID');
  });

  it('registrasi dengan kode OTP cocok berhasil membuat akun', async () => {
    (prisma.user.findFirst as any).mockResolvedValue(null);
    (prisma.passwordResetToken.findFirst as any).mockResolvedValue({
      id: 'token-abc',
      otp_code: '123456',
    });
    (prisma.user.create as any).mockResolvedValue({
      id: 'new-user-123',
      nama: 'Budi Santoso',
      nomor_identitas: '1234525001',
    });

    const req = new NextRequest('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1234525001',
        nama: 'Budi Santoso',
        email: 'budi_1234525001@mhs.unj.ac.id',
        password: 'Password123!',
        password_confirmation: 'Password123!',
        otp: '123456',
      }),
    });

    const res = await registerHandler(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(prisma.passwordResetToken.deleteMany).toHaveBeenCalled();
  });
});

describe('9. Validasi Email Resmi Civitas Akademika UNJ', () => {
  it('menerima email mahasiswa berformat nama_NIM@mhs.unj.ac.id yang cocok dengan NIM', () => {
    const res = validasiEmailCivitasUnj({
      email: 'ahmad_1519625001@mhs.unj.ac.id',
      jenis: 'NIM',
      nomorIdentitas: '1519625001',
    });
    expect(res.valid).toBe(true);
    expect(res.emailNormal).toBe('ahmad_1519625001@mhs.unj.ac.id');
  });

  it('menerima email mahasiswa berformat NIM@mhs.unj.ac.id yang cocok dengan NIM', () => {
    const res = validasiEmailCivitasUnj({
      email: '1519625001@mhs.unj.ac.id',
      jenis: 'NIM',
      nomorIdentitas: '1519625001',
    });
    expect(res.valid).toBe(true);
  });

  it('menerima email mahasiswa dengan pemisah titik (nama.NIM@mhs.unj.ac.id)', () => {
    const res = validasiEmailCivitasUnj({
      email: 'ahmad.fauzi_1519625001@mhs.unj.ac.id',
      jenis: 'NIM',
      nomorIdentitas: '1519625001',
    });
    expect(res.valid).toBe(true);
  });

  it('menolak email mahasiswa jika NIM di email tidak sesuai dengan NIM pendaftaran', () => {
    const res = validasiEmailCivitasUnj({
      email: 'ahmad_1519625999@mhs.unj.ac.id',
      jenis: 'NIM',
      nomorIdentitas: '1519625001',
    });
    expect(res.valid).toBe(false);
    expect(res.kode).toBe('EMAIL_NIM_MISMATCH');
    expect(res.alasan).toContain('NIM pada email tidak sesuai');
  });

  it('menolak email mahasiswa jika tidak memuat NIM sama sekali', () => {
    const res = validasiEmailCivitasUnj({
      email: 'ahmad@mhs.unj.ac.id',
      jenis: 'NIM',
      nomorIdentitas: '1519625001',
    });
    expect(res.valid).toBe(false);
    expect(res.kode).toBe('EMAIL_NIM_MISMATCH');
  });

  it('menolak email mahasiswa jika bukan domain @mhs.unj.ac.id (misal gmail atau @unj.ac.id)', () => {
    const resGmail = validasiEmailCivitasUnj({
      email: 'ahmad_1519625001@gmail.com',
      jenis: 'NIM',
      nomorIdentitas: '1519625001',
    });
    expect(resGmail.valid).toBe(false);
    expect(resGmail.kode).toBe('BUKAN_DOMAIN_MHS');

    const resUnj = validasiEmailCivitasUnj({
      email: 'ahmad_1519625001@unj.ac.id',
      jenis: 'NIM',
      nomorIdentitas: '1519625001',
    });
    expect(resUnj.valid).toBe(false);
    expect(resUnj.kode).toBe('BUKAN_DOMAIN_MHS');
  });

  it('menerima email dosen/tendik berdomain @unj.ac.id dan subdomain kampus', () => {
    const resDosen = validasiEmailCivitasUnj({
      email: 'budi.santoso@unj.ac.id',
      jenis: 'NIDN',
      nomorIdentitas: '0021047506',
    });
    expect(resDosen.valid).toBe(true);

    const resStaff = validasiEmailCivitasUnj({
      email: 'budi@staff.unj.ac.id',
      jenis: 'NUPTK',
      nomorIdentitas: '2260773674130293',
    });
    expect(resStaff.valid).toBe(true);
  });

  it('menolak email dosen/tendik jika menggunakan domain non-UNJ', () => {
    const res = validasiEmailCivitasUnj({
      email: 'dosen@gmail.com',
      jenis: 'NIDN',
      nomorIdentitas: '0021047506',
    });
    expect(res.valid).toBe(false);
    expect(res.kode).toBe('BUKAN_DOMAIN_UNJ');
  });

  it('helper buatSaranEmailMahasiswa menghasilkan format namaDepan_NIM@mhs.unj.ac.id', () => {
    expect(buatSaranEmailMahasiswa('Ahmad Fauzi', '1519625001')).toBe('ahmad_1519625001@mhs.unj.ac.id');
    expect(buatSaranEmailMahasiswa('', '1519625001')).toBe('1519625001@mhs.unj.ac.id');
  });

  it('endpoint send-otp menolak email dengan format tidak valid', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/register/send-otp', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1519625001',
        nama: 'Ahmad Fauzi',
        email: 'bukan-format-email',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await sendRegisterOtpHandler(req);
    const data = await res.json();
    expect(res.status).toBe(422);
    expect(data.kode).toBe('FORMAT_TIDAK_VALID');
  });

  it('endpoint send-otp menerima email aktif pilihan user (misal @gmail.com)', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/register/send-otp', {
      method: 'POST',
      body: JSON.stringify({
        jenis: 'NIM',
        nomor: '1519625001',
        nama: 'Ahmad Fauzi',
        email: 'ahmad.fauzi@gmail.com',
        password: 'Password123!',
        password_confirmation: 'Password123!',
      }),
    });

    const res = await sendRegisterOtpHandler(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.status).toBe('success');
    expect(data.data.email).toBe('ahmad.fauzi@gmail.com');
  });
});

describe('9. Pengujian Kerentanan Keamanan (Security Audit Fixes)', () => {
  it('VULN-01: /api/auth/reset-password diblokir permanen dengan status 410 Gone', async () => {
    const res = await resetPasswordHandler();
    const data = await res.json();
    expect(res.status).toBe(410);
    expect(data.code).toBe('ENDPOINT_DEPRECATED');
  });

  it('VULN-02: /api/auth/send-otp menolak jika email tidak cocok dengan email akun korban di DB', async () => {
    const mockUser = {
      id: 'user-victim',
      email: 'korban_1519625001@mhs.unj.ac.id',
      nomor_identitas: '1519625001',
      status: 'aktif',
    };
    (prisma.user.findFirst as any).mockResolvedValueOnce(mockUser);

    const req = new NextRequest('http://localhost:3000/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({
        nomor: '1519625001',
        email: 'attacker@evil.com', // Penyerang mencoba mengalihkan OTP
      }),
    });

    const res = await sendOtpHandler(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.message).toContain('tidak cocok dengan akun terdaftar');
  });

  it('VULN-02: /api/auth/send-otp hanya menyimpan OTP untuk email resmi korban di DB', async () => {
    const mockUser = {
      id: 'user-victim',
      email: 'korban_1519625001@mhs.unj.ac.id',
      nomor_identitas: '1519625001',
      status: 'aktif',
    };
    (prisma.user.findFirst as any).mockResolvedValueOnce(mockUser);

    const req = new NextRequest('http://localhost:3000/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({
        nomor: '1519625001',
        email: 'korban_1519625001@mhs.unj.ac.id',
      }),
    });

    const res = await sendOtpHandler(req);
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data.status).toBe('success');
    expect(data.data.maskedEmail).toContain('ko***1@mhs.unj.ac.id');
    expect(data.data.email).toBeUndefined();
    expect(prisma.passwordResetToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'korban_1519625001@mhs.unj.ac.id'
        })
      })
    );
  });

  it('VULN-06: /api/auth/change-password menolak jika kata sandi saat ini tidak diisi', async () => {
    (validateSessionToken as any).mockResolvedValueOnce({
      user: {
        id: 'user-1',
        password_hash: 'hashed_pw',
        must_change_password: false,
      },
    });

    const req = new NextRequest('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: {
        cookie: 'kalibra_session=mock-token',
      },
      body: JSON.stringify({
        newPassword: 'PasswordBaru123!',
      }),
    });

    const res = await changePasswordHandler(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.message).toContain('Kata sandi saat ini wajib diisi');
  });

  it('VULN-06: /api/auth/change-password menolak jika kata sandi saat ini salah', async () => {
    (validateSessionToken as any).mockResolvedValueOnce({
      user: {
        id: 'user-1',
        password_hash: 'hashed_pw',
        must_change_password: false,
      },
    });
    (verifyPassword as any).mockResolvedValueOnce(false);

    const req = new NextRequest('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: {
        cookie: 'kalibra_session=mock-token',
      },
      body: JSON.stringify({
        currentPassword: 'WrongPassword123!',
        newPassword: 'PasswordBaru123!',
      }),
    });

    const res = await changePasswordHandler(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.message).toContain('Kata sandi saat ini salah');
  });

  it('VULN-06: /api/auth/change-password menolak jika kata sandi baru sama dengan kata sandi lama', async () => {
    (validateSessionToken as any).mockResolvedValueOnce({
      user: {
        id: 'user-1',
        password_hash: 'hashed_pw',
        must_change_password: false,
      },
    });
    (verifyPassword as any).mockResolvedValueOnce(true);

    const req = new NextRequest('http://localhost:3000/api/auth/change-password', {
      method: 'POST',
      headers: {
        cookie: 'kalibra_session=mock-token',
      },
      body: JSON.stringify({
        currentPassword: 'PasswordLama123!',
        newPassword: 'PasswordLama123!',
      }),
    });

    const res = await changePasswordHandler(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.message).toContain('tidak boleh sama dengan kata sandi lama');
  });
});

