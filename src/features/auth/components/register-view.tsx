'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useTransition, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import { buttonVariants, Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { FieldGroup, Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Icons } from '@/components/icons';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator
} from '@/components/ui/input-otp';
import { cn } from '@/lib/utils';
import { sanitizeInput } from '@/lib/security';
import { APP_NAME } from '@/lib/brand';
import { validasiSesuaiJenis, type JenisIdentitas } from '@/lib/validasi-identitas';
import { validasiNamaLengkap } from '@/lib/validasi-nama';
import { validasiEmailCivitasUnj, buatSaranEmailMahasiswa } from '@/lib/validasi-email-unj';
import { lookupPDDiktiMahasiswa } from '@/lib/pddikti';
import { InteractiveGridPattern } from './interactive-grid';

const CURRENT_YEAR = new Date().getFullYear();

export default function RegisterView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const nomorParam = searchParams.get('nomor') || '';
  const namaParam = searchParams.get('nama') || '';
  const jenisParam = (searchParams.get('jenis') || 'NIM').toUpperCase();

  // Wizard Step: 'form' (isi data diri) -> 'verify-otp' (verifikasi 6 digit OTP)
  const [step, setStep] = useState<'form' | 'verify-otp'>('form');

  const [selectedJenis, setSelectedJenis] = useState<'NIM' | 'NIDN'>(
    jenisParam === 'NIDN' ? 'NIDN' : 'NIM'
  );
  const [nomor, setNomor] = useState(nomorParam);
  const [nama, setNama] = useState(namaParam);
  const [email, setEmail] = useState('');
  const [nomorHp, setNomorHp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // OTP State
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [sentToEmail, setSentToEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null);

  const [nomorError, setNomorError] = useState('');
  const [namaError, setNamaError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const [loading, startTransition] = useTransition();

  // Countdown timer untuk kirim ulang OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Otomatis deteksi NUPTK jika 16 digit
  const effectiveJenis: JenisIdentitas = useMemo(() => {
    const clean = nomor.trim();
    if (clean.length === 16) return 'NUPTK';
    return selectedJenis;
  }, [nomor, selectedJenis]);

  const handleSelectJenis = (j: 'NIM' | 'NIDN') => {
    setSelectedJenis(j);
    setNomorError('');
    setEmailError('');
  };

  const handleNomorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNomor(val);
    setNomorError('');
    const clean = val.trim();

    // Auto-fetch nama resmi dari PDDikti jika NIM 10 digit dan input nama masih kosong
    if (clean.length === 10 && effectiveJenis === 'NIM' && !nama) {
      lookupPDDiktiMahasiswa(clean).then((student) => {
        if (student && student.nama) {
          setNama(student.nama);
          setNamaError('');
        }
      }).catch(() => {});
    }

    // Jika email sudah terisi, validasi format
    if (email && clean.length >= 8) {
      const cek = validasiEmailCivitasUnj({
        email,
        jenis: effectiveJenis,
        nomorIdentitas: clean,
        allowPersonalEmail: true
      });
      if (!cek.valid) {
        setEmailError(cek.alasan || 'Format email tidak valid.');
      } else {
        setEmailError('');
      }
    }
  };

  const handleNamaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNama(val);
    setNamaError('');
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    const clean = val.trim();
    if (clean) {
      const cek = validasiEmailCivitasUnj({
        email: clean,
        jenis: effectiveJenis,
        nomorIdentitas: nomor.trim(),
        allowPersonalEmail: true
      });
      if (!cek.valid) {
        setEmailError(cek.alasan || 'Format email tidak sesuai.');
      } else {
        setEmailError('');
      }
    } else {
      setEmailError('');
    }
  };

  // ─── TAHAP 1: VALIDASI FORM & KIRIM KODE OTP ───
  const handleRequestOtp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNomorError('');
    setNamaError('');
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');

    const cleanNomor = sanitizeInput(nomor).trim();
    const cleanNama = sanitizeInput(nama).trim();
    const cleanEmail = sanitizeInput(email).trim().toLowerCase();
    const cleanPassword = sanitizeInput(password);

    // 1. Validasi Nomor Sisi Klien
    const cekNomor = validasiSesuaiJenis(effectiveJenis, cleanNomor);
    if (!cekNomor.valid) {
      setNomorError(cekNomor.alasan);
      return;
    }

    // 2. Validasi Nama Sisi Klien
    const cekNama = validasiNamaLengkap(cleanNama);
    if (!cekNama.valid) {
      setNamaError(cekNama.alasan);
      return;
    }

    // 3. Validasi Email (bisa Gmail, Yahoo, email kampus @mhs.unj.ac.id, dsb.)
    const cekEmail = validasiEmailCivitasUnj({
      email: cleanEmail,
      jenis: effectiveJenis,
      nomorIdentitas: cleanNomor,
      allowPersonalEmail: true
    });
    if (!cekEmail.valid) {
      setEmailError(cekEmail.alasan || 'Alamat email tidak valid.');
      toast.error(cekEmail.alasan || 'Alamat email tidak valid.');
      return;
    }

    // 4. Validasi Kata Sandi
    if (cleanPassword.length < 8) {
      setPasswordError('Kata sandi minimal 8 karakter.');
      return;
    }

    if (cleanPassword !== confirmPassword) {
      setConfirmPasswordError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    if (!agreeTerms) {
      toast.error('Anda harus menyetujui Ketentuan Layanan dan Kebijakan Privasi.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/auth/register/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jenis: effectiveJenis,
            nomor: cleanNomor,
            nama: cekNama.nama,
            email: cleanEmail,
            nomor_hp: nomorHp.trim(),
            password: cleanPassword,
            password_confirmation: confirmPassword
          })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          if (res.status === 409 || data.kode === 'SUDAH_TERDAFTAR') {
            const pesan = data.alasan || 'Nomor ini sudah terdaftar. Silakan masuk.';
            setNomorError(pesan);
            toast.error(pesan);
            return;
          }

          if (data.kode === 'EMAIL_SUDAH_TERDAFTAR') {
            setEmailError(data.alasan || 'Email ini sudah terdaftar.');
            toast.error(data.alasan || 'Email ini sudah terdaftar.');
            return;
          }

          if (res.status === 422) {
            if (data.kode?.includes('EMAIL') || data.kode?.includes('DOMAIN') || data.kode === 'NIM_BELUM_DIISI') {
              setEmailError(data.alasan || 'Email kampus tidak sesuai ketentuan UNJ.');
              toast.error(data.alasan || 'Email kampus tidak sesuai ketentuan UNJ.');
            } else if (data.kode?.startsWith('NIM') || data.kode === 'PANJANG_TIDAK_SESUAI' || data.kode === 'BUKAN_ANGKA') {
              setNomorError(data.alasan || 'Nomor identitas tidak valid.');
            } else if (data.kode?.includes('KATA') || data.kode?.includes('NAMA') || data.kode?.includes('GELAR')) {
              setNamaError(data.alasan || 'Nama lengkap tidak valid.');
            } else if (data.kode?.includes('PASSWORD')) {
              setPasswordError(data.alasan || 'Kata sandi tidak valid.');
            } else {
              toast.error(data.alasan || 'Data registrasi tidak valid.');
            }
            return;
          }

          const errMsg = data.alasan || data.message || 'Gagal mengirim kode OTP. Silakan coba kembali.';
          toast.error(errMsg);
          return;
        }

        toast.success(data.message || 'Kode verifikasi 6 digit telah dikirim ke email Anda.');
        setMaskedEmail(data.data?.maskedEmail || cleanEmail);
        setSentToEmail(data.data?.sentTo || cleanEmail);
        setResendCooldown(60);
        if (data.data?.demoOtp) {
          setDemoOtpHint(data.data.demoOtp);
        }
        setStep('verify-otp');
      } catch {
        toast.error('Terjadi kesalahan jaringan saat meminta kode OTP.');
      }
    });
  };

  // ─── KIRIM ULANG KODE OTP ───
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;

    startTransition(async () => {
      try {
        const cleanNomor = sanitizeInput(nomor).trim();
        const cleanNama = sanitizeInput(nama).trim();
        const cleanEmail = sanitizeInput(email).trim().toLowerCase();
        const cleanPassword = sanitizeInput(password);

        const res = await fetch('/api/auth/register/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jenis: effectiveJenis,
            nomor: cleanNomor,
            nama: cleanNama,
            email: cleanEmail,
            nomor_hp: nomorHp.trim(),
            password: cleanPassword,
            password_confirmation: confirmPassword
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(data.alasan || 'Gagal mengirim ulang kode OTP.');
          return;
        }

        toast.success('Kode OTP baru telah dikirimkan ke email Anda.');
        setResendCooldown(60);
        if (data.data?.demoOtp) {
          setDemoOtpHint(data.data.demoOtp);
        }
      } catch {
        toast.error('Terjadi kesalahan jaringan saat mengirim ulang kode OTP.');
      }
    });
  };

  // ─── TAHAP 2: VERIFIKASI KODE OTP & BUAT AKUN ───
  const handleVerifyOtpAndRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOtpError('');

    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      setOtpError('Masukkan 6 digit kode verifikasi lengkap.');
      return;
    }

    const cleanNomor = sanitizeInput(nomor).trim();
    const cleanNama = sanitizeInput(nama).trim();
    const cleanEmail = sanitizeInput(email).trim().toLowerCase();
    const cleanPassword = sanitizeInput(password);

    startTransition(async () => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jenis: effectiveJenis,
            nomor: cleanNomor,
            nama: cleanNama,
            email: cleanEmail,
            sentTo: sentToEmail,
            nomor_hp: nomorHp.trim(),
            password: cleanPassword,
            password_confirmation: confirmPassword,
            otp: cleanOtp
          })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          if (data.kode === 'OTP_INVALID') {
            setOtpError(data.alasan || 'Kode OTP salah atau sudah kedaluwarsa.');
            return;
          }

          toast.error(data.alasan || 'Pendaftaran gagal. Silakan coba kembali.');
          return;
        }

        toast.success(`Akun berhasil dibuat! Selamat datang di ${APP_NAME}.`);
        router.push(data.data?.destination || '/pelapor/dashboard');
        router.refresh();
      } catch {
        toast.error('Terjadi kesalahan jaringan saat memverifikasi akun.');
      }
    });
  };

  return (
    <div className='min-h-screen w-full bg-background flex flex-col lg:grid lg:grid-cols-2'>
      {/* ─── MOBILE ONLY TOP BAR ─── */}
      <header className='lg:hidden sticky top-0 z-30 w-full border-b border-border/60 bg-background/95 backdrop-blur-md px-4 py-3 flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <Icons.logo className='size-7 shrink-0 text-primary' />
          <span className='font-bold text-base tracking-tight text-foreground'>{APP_NAME}</span>
        </div>
        <Link
          href='/login'
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'sm' }),
            'h-9 px-3 text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5'
          )}
        >
          <Icons.chevronLeft className='size-3.5' />
          <span>Kembali ke Login</span>
        </Link>
      </header>

      {/* ─── SISI KIRI (DESKTOP ONLY): BRAND IDENTITAS UNJ FIX / KALIBRA ─── */}
      <div className='bg-muted relative hidden h-full flex-col p-10 text-white lg:flex dark:border-r'>
        <div className='absolute inset-0 bg-sidebar' />
        <div className='text-sidebar-foreground relative z-20 flex items-center text-lg font-medium'>
          <Icons.logo className='size-8 shrink-0 mr-2.5' />
          <span className='font-bold tracking-tight'>{APP_NAME}</span>
        </div>
        <InteractiveGridPattern
          className={cn(
            'mask-[radial-gradient(400px_circle_at_center,white,transparent)]',
            'inset-x-0 inset-y-[0%] h-full skew-y-12'
          )}
        />
        <div className='text-sidebar-foreground relative z-20 mt-auto'>
          <blockquote className='space-y-2'>
            <p className='text-lg leading-relaxed'>
              &ldquo;Layanan terpadu pelaporan dan pemeliharaan fasilitas sarana prasarana pembelajaran Universitas Negeri Jakarta.&rdquo;
            </p>
            <footer className='text-sidebar-foreground/70 text-sm'>
              Subbagian Umum & Sarana Prasarana FT UNJ
            </footer>
          </blockquote>
        </div>
      </div>

      {/* ─── SISI KANAN: FORMULIR REGISTRASI MANUAL DENGAN OTP ─── */}
      <div className='relative flex-1 flex flex-col justify-between overflow-y-auto overflow-x-hidden min-h-[calc(100dvh-57px)] lg:min-h-screen px-4 py-6 sm:px-6 lg:p-8'>
        <Link
          href='/login'
          className={cn(
            buttonVariants({ variant: 'ghost' }),
            'hidden lg:inline-flex absolute top-8 right-8 z-20'
          )}
        >
          Kembali ke Login
        </Link>

        <div className='w-full max-w-sm sm:max-w-md mx-auto my-auto flex flex-col space-y-5'>
          {/* ══════════════════════════════════════════════════════════
              LANGKAH 1: ISI FORMULIR DATA PENDAFTARAN
          ══════════════════════════════════════════════════════════ */}
          {step === 'form' && (
            <>
              {/* Header */}
              <div className='flex flex-col space-y-1.5 text-center items-center'>
                <Icons.logo className='hidden sm:block lg:hidden size-10 shrink-0 mb-1 text-primary' />
                <h1 className='text-xl sm:text-2xl font-bold tracking-tight text-foreground'>
                  Registrasi Akun Civitas UNJ
                </h1>
                <p className='text-muted-foreground text-xs leading-relaxed max-w-xs sm:max-w-sm'>
                  Pendaftaran akun pelapor {APP_NAME} untuk civitas akademika Universitas Negeri Jakarta
                </p>
              </div>

              <form onSubmit={handleRequestOtp} className='w-full space-y-4 text-left'>
                <FieldGroup className='space-y-3.5'>
                  {/* Pilihan Jenis Identitas (NIM / NIDN / NUPTK Otomatis) */}
                  <div>
                    <FieldLabel className='block text-xs font-medium text-foreground mb-1.5'>
                      Jenis Identitas *
                    </FieldLabel>
                    {effectiveJenis === 'NUPTK' ? (
                      <div className='p-2.5 rounded-lg border border-primary/30 bg-primary/5 text-xs flex items-center justify-between'>
                        <span className='font-semibold text-primary'>Terdeteksi NUPTK (16 Digit)</span>
                        <span className='text-[10px] text-muted-foreground'>Tenaga Pendidik / Staf</span>
                      </div>
                    ) : (
                      <div className='grid grid-cols-2 gap-2'>
                        <button
                          type='button'
                          onClick={() => handleSelectJenis('NIM')}
                          className={cn(
                            'py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all',
                            selectedJenis === 'NIM'
                              ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                              : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50'
                          )}
                        >
                          Mahasiswa (NIM)
                        </button>
                        <button
                          type='button'
                          onClick={() => handleSelectJenis('NIDN')}
                          className={cn(
                            'py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all',
                            selectedJenis === 'NIDN'
                              ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                              : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/50'
                          )}
                        >
                          Dosen (NIDN)
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Nomor Identitas */}
                  <Field data-invalid={!!nomorError}>
                    <FieldLabel htmlFor='reg-nomor'>
                      {effectiveJenis === 'NUPTK'
                        ? 'Nomor NUPTK (16 Digit) *'
                        : selectedJenis === 'NIDN'
                          ? 'Nomor NIDN (10 Digit) *'
                          : 'Nomor Induk Mahasiswa (NIM 10 Digit) *'}
                    </FieldLabel>
                    <Input
                      id='reg-nomor'
                      name='nomor'
                      type='text'
                      value={nomor}
                      onChange={handleNomorChange}
                      placeholder={
                        effectiveJenis === 'NUPTK'
                          ? 'Masukkan 16 digit NUPTK...'
                          : selectedJenis === 'NIDN'
                            ? 'Masukkan 10 digit NIDN...'
                            : 'contoh: 1519625001'
                      }
                      maxLength={16}
                      disabled={loading}
                      className='w-full font-mono text-sm'
                    />
                    {nomorError && <FieldError id='reg-nomor-error'>{nomorError}</FieldError>}
                  </Field>

                  {/* Nama Lengkap */}
                  <Field data-invalid={!!namaError}>
                    <FieldLabel htmlFor='reg-nama'>Nama Lengkap Sesuai Identitas *</FieldLabel>
                    <Input
                      id='reg-nama'
                      name='nama'
                      type='text'
                      value={nama}
                      onChange={handleNamaChange}
                      placeholder='contoh: Ahmad Fahmi Fadillah'
                      maxLength={100}
                      disabled={loading}
                      className='w-full'
                    />
                    <p className='text-[11px] text-muted-foreground mt-1'>
                      Tulis nama lengkap sesuai identitas, tanpa singkatan atau gelar.
                    </p>
                    {namaError && <FieldError id='reg-nama-error'>{namaError}</FieldError>}
                  </Field>

                  {/* Email */}
                  <Field data-invalid={!!emailError}>
                    <FieldLabel htmlFor='reg-email'>
                      Email Aktif (Penerima Kode OTP & Notifikasi) *
                    </FieldLabel>
                    <Input
                      id='reg-email'
                      name='email'
                      type='email'
                      value={email}
                      onChange={handleEmailChange}
                      placeholder='contoh: namaanda@gmail.com atau nim@mhs.unj.ac.id'
                      maxLength={80}
                      disabled={loading}
                      className={cn(
                        'w-full',
                        emailError && 'border-destructive focus-visible:ring-destructive/30'
                      )}
                      aria-invalid={!!emailError}
                    />
                    {emailError ? (
                      <div className='flex items-start gap-1.5 mt-1.5 p-2.5 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs'>
                        <Icons.warning className='size-3.5 mt-0.5 shrink-0' />
                        <span className='leading-tight font-medium'>{emailError}</span>
                      </div>
                    ) : (
                      <p className='text-[11px] text-muted-foreground mt-1'>
                        Bisa menggunakan Gmail pribadi atau email kampus aktif Anda. Kode OTP verifikasi dan status pengerjaan laporan akan dikirim ke email ini.
                      </p>
                    )}
                  </Field>

                  {/* Nomor WhatsApp / HP (Opsional) */}
                  <Field>
                    <FieldLabel htmlFor='reg-hp'>Nomor WhatsApp / HP (Opsional)</FieldLabel>
                    <Input
                      id='reg-hp'
                      name='nomorHp'
                      type='tel'
                      value={nomorHp}
                      onChange={(e) => setNomorHp(e.target.value)}
                      placeholder='contoh: 081234567890'
                      maxLength={20}
                      disabled={loading}
                      className='w-full'
                    />
                  </Field>

                  {/* Kata Sandi Baru */}
                  <Field data-invalid={!!passwordError}>
                    <FieldLabel htmlFor='reg-password'>Buat Kata Sandi *</FieldLabel>
                    <div className='relative w-full'>
                      <Input
                        id='reg-password'
                        name='password'
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (passwordError) setPasswordError('');
                        }}
                        placeholder='Minimal 8 karakter...'
                        maxLength={64}
                        disabled={loading}
                        className='w-full pr-10'
                      />
                      <button
                        type='button'
                        onClick={() => setShowPassword((prev) => !prev)}
                        disabled={loading}
                        className='absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground size-8 flex items-center justify-center rounded transition-colors'
                        aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                      >
                        {showPassword ? <Icons.eyeOff className='size-4' /> : <Icons.eye className='size-4' />}
                      </button>
                    </div>
                    {passwordError && <FieldError id='reg-password-error'>{passwordError}</FieldError>}
                  </Field>

                  {/* Konfirmasi Kata Sandi */}
                  <Field data-invalid={!!confirmPasswordError}>
                    <FieldLabel htmlFor='reg-confirm-password'>Konfirmasi Kata Sandi *</FieldLabel>
                    <div className='relative w-full'>
                      <Input
                        id='reg-confirm-password'
                        name='confirmPassword'
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (confirmPasswordError) setConfirmPasswordError('');
                        }}
                        placeholder='Ulangi kata sandi baru...'
                        maxLength={64}
                        disabled={loading}
                        className='w-full pr-10'
                      />
                      <button
                        type='button'
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        disabled={loading}
                        className='absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground size-8 flex items-center justify-center rounded transition-colors'
                        aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi' : 'Tampilkan konfirmasi'}
                      >
                        {showConfirmPassword ? <Icons.eyeOff className='size-4' /> : <Icons.eye className='size-4' />}
                      </button>
                    </div>
                    {confirmPasswordError && (
                      <FieldError id='reg-confirm-password-error'>{confirmPasswordError}</FieldError>
                    )}
                  </Field>

                  {/* Checkbox Ketentuan Layanan */}
                  <div className='flex items-start gap-2.5 pt-1'>
                    <Checkbox
                      id='reg-terms'
                      checked={agreeTerms}
                      onCheckedChange={(checked) => setAgreeTerms(!!checked)}
                      disabled={loading}
                      className='mt-0.5'
                    />
                    <label
                      htmlFor='reg-terms'
                      className='text-xs text-muted-foreground leading-relaxed cursor-pointer select-none'
                    >
                      Saya menyatakan bahwa data yang saya masukkan adalah benar civitas akademika Universitas Negeri Jakarta.
                    </label>
                  </div>
                </FieldGroup>

                <LoadingButton
                  loading={loading}
                  type='submit'
                  className='w-full font-semibold mt-2'
                  disabled={loading}
                >
                  {loading ? 'Mengirim Kode OTP…' : 'Lanjutkan & Kirim Kode OTP'}
                </LoadingButton>

                <div className='text-center pt-2'>
                  <p className='text-xs text-muted-foreground'>
                    Sudah memiliki akun?{' '}
                    <Link href='/login' className='font-semibold text-primary hover:underline'>
                      Masuk di sini
                    </Link>
                  </p>
                </div>
              </form>
            </>
          )}

          {/* ══════════════════════════════════════════════════════════
              LANGKAH 2: VERIFIKASI KODE OTP (6 DIGIT)
          ══════════════════════════════════════════════════════════ */}
          {step === 'verify-otp' && (
            <div className='space-y-5 animate-in fade-in-50 duration-200'>
              <div className='flex flex-col space-y-1.5 text-center items-center'>
                <div className='size-11 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-1'>
                  <Icons.mail className='size-5' />
                </div>
                <h1 className='text-xl sm:text-2xl font-bold tracking-tight text-foreground'>
                  Verifikasi Kode OTP
                </h1>
                <p className='text-muted-foreground text-xs leading-relaxed max-w-xs sm:max-w-sm'>
                  Kode 6 digit telah dikirim ke{' '}
                  <span className='font-semibold text-foreground'>{maskedEmail}</span> untuk pendaftaran akun Anda.
                </p>
              </div>

              {/* Demo Hint untuk Pengujian Tugas Kampus */}
              {demoOtpHint && (
                <div className='p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between'>
                  <span className='font-medium'>💡 Kode OTP Uji Coba:</span>
                  <span className='font-mono font-bold tracking-widest text-sm'>{demoOtpHint}</span>
                </div>
              )}

              <form onSubmit={handleVerifyOtpAndRegister} className='w-full space-y-4 text-left'>
                <FieldGroup className='space-y-3.5'>
                  <Field data-invalid={!!otpError} className='space-y-2'>
                    <div className='flex items-center justify-between'>
                      <FieldLabel htmlFor='otp-input'>Kode OTP (6 Digit) *</FieldLabel>
                      <button
                        type='button'
                        onClick={handleResendOtp}
                        disabled={resendCooldown > 0 || loading}
                        className={cn(
                          'text-xs font-medium transition-colors',
                          resendCooldown > 0
                            ? 'text-muted-foreground cursor-not-allowed'
                            : 'text-primary hover:underline cursor-pointer'
                        )}
                      >
                        {resendCooldown > 0
                          ? `Kirim ulang (${resendCooldown}s)`
                          : 'Kirim Ulang Kode'}
                      </button>
                    </div>

                    <div className='flex justify-center py-2'>
                      <InputOTP
                        maxLength={6}
                        value={otp}
                        onChange={(val) => {
                          setOtp(val);
                          if (otpError) setOtpError('');
                        }}
                        disabled={loading}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} className='size-10 sm:size-12 text-lg font-bold' />
                          <InputOTPSlot index={1} className='size-10 sm:size-12 text-lg font-bold' />
                          <InputOTPSlot index={2} className='size-10 sm:size-12 text-lg font-bold' />
                        </InputOTPGroup>
                        <InputOTPSeparator />
                        <InputOTPGroup>
                          <InputOTPSlot index={3} className='size-10 sm:size-12 text-lg font-bold' />
                          <InputOTPSlot index={4} className='size-10 sm:size-12 text-lg font-bold' />
                          <InputOTPSlot index={5} className='size-10 sm:size-12 text-lg font-bold' />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    {otpError && <FieldError id='otp-error' className='text-center'>{otpError}</FieldError>}
                  </Field>
                </FieldGroup>

                <div className='space-y-2 pt-2'>
                  <LoadingButton
                    type='submit'
                    loading={loading}
                    disabled={loading || otp.length < 6}
                    className='w-full font-semibold h-11 text-sm shadow-xs'
                  >
                    {loading ? 'Memverifikasi Akun…' : 'Verifikasi & Selesaikan Pendaftaran'}
                  </LoadingButton>

                  <Button
                    type='button'
                    variant='ghost'
                    disabled={loading}
                    onClick={() => {
                      setStep('form');
                      setOtp('');
                      setOtpError('');
                    }}
                    className='w-full text-xs text-muted-foreground hover:text-foreground h-9'
                  >
                    Ubah Data Pendaftaran
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>

        <div className='text-center text-xs text-muted-foreground/60 py-2'>
          &copy; {CURRENT_YEAR} {APP_NAME} Universitas Negeri Jakarta
        </div>
      </div>
    </div>
  );
}
