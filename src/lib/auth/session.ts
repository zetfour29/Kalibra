import { Role, ROLE_LABELS } from './role-prefix';

export interface UserSession {
  role: Role;
  code: string;
  name: string;
  email?: string;
  unit?: string;
  roleLabel: string;
  createdAt: number;
  expiresAt: number;
}

export const SESSION_COOKIE_NAME = 'unj_session';
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 hari

/**
 * Menyimpan sesi login pengguna ke dalam cookie browser (client-side)
 */
export function setClientSession(
  role: Role,
  code: string,
  extra?: { name?: string; email?: string; unit?: string },
  rememberMe: boolean = true
): UserSession {
  const now = Date.now();
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60; // 30 hari vs 1 hari
  const session: UserSession = {
    role,
    code,
    name:
      extra?.name ||
      (code.startsWith('021')
        ? 'Ahmad Fauzi (Mahasiswa)'
        : code.startsWith('022')
          ? 'Bambang Irawan (Teknisi)'
          : code.startsWith('023')
            ? 'Prof. Dr. Ir. Hendra (Pimpinan)'
            : 'Super Admin Subbagian Umum & Sarana Prasarana FT UNJ'),
    email: extra?.email,
    unit: extra?.unit,
    roleLabel: ROLE_LABELS[role],
    createdAt: now,
    expiresAt: now + maxAge * 1000
  };

  if (typeof document !== 'undefined') {
    const isSecure = window.location.protocol === 'https:';
    const encoded = encodeURIComponent(JSON.stringify(session));
    const secureFlag = isSecure ? '; Secure' : '';
    document.cookie = `${SESSION_COOKIE_NAME}=${encoded}; path=/; max-age=${maxAge}; SameSite=Lax${secureFlag}`;
  }

  return session;
}

/**
 * Membaca sesi login saat ini dari cookie browser (client-side)
 */
export function getClientSession(): UserSession | null {
  if (typeof document === 'undefined') return null;

  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [rawKey, rawValue] = cookie.trim().split('=');
    if (rawKey === SESSION_COOKIE_NAME && rawValue) {
      try {
        const parsed = JSON.parse(decodeURIComponent(rawValue)) as UserSession;
        if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
          clearClientSession();
          return null;
        }
        return parsed;
      } catch {
        return null;
      }
    }
  }

  return null;
}

/**
 * Menghapus sesi login dan cookie saat logout
 */
export function clearClientSession(): void {
  if (typeof document !== 'undefined') {
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    document.cookie = `unj_role=; path=/; max-age=0; SameSite=Lax`;
  }
}

/**
 * Helper untuk parse cookie sesi dari header string (server-side / middleware)
 */
export function parseServerSession(cookieValue?: string): UserSession | null {
  if (!cookieValue) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(cookieValue)) as UserSession;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
