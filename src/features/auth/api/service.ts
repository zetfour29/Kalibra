import { ROLE_DESTINATIONS, resolveRoleFromCode } from '@/lib/auth/role-prefix';
import { setClientSession, clearClientSession, getClientSession } from '@/lib/auth/session';
import type { LoginCredentials, AuthResponse, DemoAccount } from './types';
import { APP_NAME } from '@/lib/brand';

/**
 * DAFTAR AKUN RESMI & DEMO KALIBRA
 *
 * Akun ini digunakan untuk pengujian cepat antarmuka frontend
 * serta menjadi standar rujukan format kredensial civitas UNJ.
 */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'pelapor',
    roleLabel: 'Pelapor (Mahasiswa/Dosen)',
    badge: 'Mahasiswa',
    identifier: '1313620045',
    password: 'unjfix2026',
    name: 'Ahmad Fauzi',
    email: 'ahmad.fauzi@mhs.unj.ac.id',
    unit: 'Fakultas Teknik (S1 Pendidikan Vokasional)',
    description: 'Akses membuat laporan sarpras, memantau riwayat progres, dan konfirmasi perbaikan.',
    icon: 'user'
  },
  {
    role: 'teknisi',
    roleLabel: 'Teknisi Lapangan Sarpras FT UNJ',
    badge: 'Teknisi Sarpras FT UNJ',
    identifier: '198503122010011003',
    password: 'unjfix2026',
    name: 'Bambang Irawan, A.Md.',
    email: 'bambang.teknisi@unj.ac.id',
    unit: 'Divisi Elektrikal & AC - Subbagian Umum & Sarana Prasarana FT UNJ',
    description: 'Akses daftar tugas perbaikan, status penanganan tiket lapangan, dan update suku cadang.',
    icon: 'tools'
  },
  {
    role: 'pimpinan',
    roleLabel: 'Pimpinan Universitas / Dekanat',
    badge: 'Pimpinan',
    identifier: '197005051995031001',
    password: 'unjfix2026',
    name: 'Prof. Dr. Ir. Hendra, M.Kom.',
    email: 'hendra.pimpinan@unj.ac.id',
    unit: 'Wakil Rektor Bidang Perencanaan & Keuangan',
    description: 'Akses ringkasan eksekutif, audit anggaran sarpras, dan persetujuan skala prioritas.',
    icon: 'briefcase'
  },
  {
    role: 'super_admin',
    roleLabel: 'Super Admin Subbagian Umum & Sarana Prasarana FT UNJ',
    badge: 'Super Admin',
    identifier: '198001012005011001',
    password: 'unjfix2026',
    name: 'Suryono Hartono, S.Kom.',
    email: 'admin.sarpras@unj.ac.id',
    unit: 'Pusat Kendali Operasional Sarpras FT UNJ Kampus A UNJ',
    description: 'Akses penuh seluruh kontrol sistem, verifikasi tiket masuk, penugasan teknisi, dan master data.',
    icon: 'shieldCheck'
  }
];

/**
 * FUNGSI LAYANAN OTENTIKASI (SERVICE LAYER)
 *
 * 👉 CATATAN UNTUK TIM BACKEND:
 * Ketika API backend (misal: POST /api/v1/auth/login) sudah siap,
 * Anda HANYA PERLU mengganti isi fungsi ini dengan pemanggilan fetch/axios ke endpoint Anda.
 * Komponen UI frontend tidak perlu diubah sama sekali!
 */
export async function loginWithCredentials(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  // Simulasi latensi jaringan yang realistis (400ms)
  await new Promise((resolve) => setTimeout(resolve, 400));

  const cleanId = credentials.identifier.trim();
  const cleanPassword = credentials.password.trim();

  if (!cleanId) {
    return {
      success: false,
      message: 'NIM, NIP, atau Email UNJ wajib diisi.'
    };
  }

  if (!cleanPassword) {
    return {
      success: false,
      message: 'Kata sandi wajib diisi.'
    };
  }

  // 1. Cari kecocokan di Daftar Akun Terdaftar (NIM, NIP, atau Email)
  const matchedAccount = DEMO_ACCOUNTS.find((acc) => {
    const isIdMatch =
      acc.identifier === cleanId ||
      acc.email.toLowerCase() === cleanId.toLowerCase();
    return isIdMatch;
  });

  if (matchedAccount) {
    // Validasi kata sandi akun
    if (cleanPassword !== matchedAccount.password) {
      return {
        success: false,
        message: 'Kata sandi yang Anda masukkan salah. Coba kata sandi demo: unjfix2026'
      };
    }

    // Set sesi aman
    const session = setClientSession(
      matchedAccount.role,
      matchedAccount.identifier,
      {
        name: matchedAccount.name,
        email: matchedAccount.email,
        unit: matchedAccount.unit
      },
      credentials.rememberMe ?? true
    );

    return {
      success: true,
      user: session,
      redirectUrl: ROLE_DESTINATIONS[matchedAccount.role],
      message: `Selamat datang, ${matchedAccount.name}!`
    };
  }

  // 2. Dukungan Kode Awalan Legacy (020, 021, 022, 023) untuk kompatibilitas
  const legacyRole = resolveRoleFromCode(cleanId);
  if (legacyRole.ok) {
    // Terima kata sandi unjfix2026 atau kata sandi minimal 4 karakter
    if (cleanPassword !== 'unjfix2026' && cleanPassword.length < 4) {
      return {
        success: false,
        message: 'Kata sandi tidak valid. Gunakan kata sandi demo: unjfix2026'
      };
    }

    const session = setClientSession(
      legacyRole.role,
      cleanId,
      undefined,
      credentials.rememberMe ?? true
    );

    return {
      success: true,
      user: session,
      redirectUrl: legacyRole.destination,
      message: `Login berhasil sebagai ${legacyRole.role}!`
    };
  }

  // 3. Jika tidak cocok sama sekali
  return {
    success: false,
    message: `NIM / NIP / Email tidak terdaftar dalam sistem ${APP_NAME}. Silakan pilih akun demo di atas untuk mencoba.`
  };
}

/**
 * Logout pengguna dan bersihkan sesi
 */
export async function logoutUser(): Promise<void> {
  clearClientSession();
}

/**
 * Mengambil sesi pengguna saat ini
 */
export function getCurrentUserSession() {
  return getClientSession();
}
