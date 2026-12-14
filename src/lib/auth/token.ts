export type Role = 'super_admin' | 'pimpinan' | 'pelapor' | 'teknisi';

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET wajib dikonfigurasi di environment production (minimal 16 karakter).');
  }
  return 'unj-fix-dev-only-session-secret-local';
}

export interface TokenPayload {
  token: string;
  userId: string;
  role: Role;
  mustChangePassword: boolean;
  exp: number;
}

// Menggunakan Web Crypto API murni (berfungsi sempurna di Node.js runtime & Edge middleware)
async function getKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    enc.encode(getSessionSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

function base64UrlEncode(bytes: Uint8Array): string {
  let str = '';
  for (let i = 0; i < bytes.length; i++) {
    str += String.fromCharCode(bytes[i]);
  }
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) {
    str += '=';
  }
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function signSessionPayload(payload: TokenPayload): Promise<string> {
  const key = await getKey();
  const enc = new TextEncoder();
  const data = JSON.stringify(payload);
  const dataBytes = enc.encode(data);
  const dataB64 = base64UrlEncode(dataBytes);

  const sigBytes = await crypto.subtle.sign('HMAC', key, enc.encode(dataB64));
  const sigB64 = base64UrlEncode(new Uint8Array(sigBytes));

  return `${dataB64}.${sigB64}`;
}

export async function verifySessionPayload(signedString?: string | null): Promise<TokenPayload | null> {
  if (!signedString || typeof signedString !== 'string') return null;

  const parts = signedString.split('.');
  if (parts.length !== 2) return null;

  const [dataB64, sigB64] = parts;

  try {
    const key = await getKey();
    const enc = new TextEncoder();
    const sigBytes = base64UrlDecode(sigB64);

    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes as unknown as BufferSource,
      enc.encode(dataB64) as unknown as BufferSource
    );
    if (!isValid) return null;

    const json = new TextDecoder().decode(base64UrlDecode(dataB64));
    const payload = JSON.parse(json) as TokenPayload;

    if (Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

