'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function UbahKataSandiPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setError('Kata sandi baru minimal 8 karakter, wajib memuat huruf besar dan angka.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal mengubah kata sandi.');
      }
      toast.success('Kata sandi berhasil diperbarui! Silakan masuk kembali.');
      router.push('/login');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '4rem auto', padding: '1.5rem', fontFamily: 'sans-serif' }}>
      <h2>Wajib Ubah Kata Sandi</h2>
      <p style={{ fontSize: '0.875rem', color: '#666' }}>
        Akun Anda diwajibkan memperbarui kata sandi sebelum dapat melanjutkan.
      </p>

      {error && (
        <p style={{ color: '#d00', fontSize: '0.875rem', marginBottom: '1rem' }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div>
          <label
            htmlFor='new-password'
            style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}
          >
            Kata Sandi Baru
          </label>
          <input
            id='new-password'
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            disabled={loading}
            style={{ width: '100%', padding: '0.5rem', boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label
            htmlFor='confirm-password'
            style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}
          >
            Konfirmasi Kata Sandi Baru
          </label>
          <input
            id='confirm-password'
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={loading}
            style={{ width: '100%', padding: '0.5rem', boxSizing: 'border-box' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ padding: '0.6rem', marginTop: '0.5rem', cursor: 'pointer' }}
        >
          {loading ? 'Memproses…' : 'Simpan Kata Sandi Baru'}
        </button>
      </form>
    </div>
  );
}

