'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition, useEffect } from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { FieldGroup, Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator
} from '@/components/ui/input-otp';
import { cn } from '@/lib/utils';
import { sanitizeInput } from '@/lib/security';
import { APP_NAME } from '@/lib/brand';
import { InteractiveGridPattern } from './interactive-grid';

interface VerifiedIdentity {
  nama: string;
  nomor_identitas: string;
  jenis_identitas: string;
  nama_pt: string;
  nama_prodi: string;
  email: string;
  maskedEmail: string;
  role?: string;
}

export default function ForgotPasswordView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramNomor = searchParams.get('nomor') || searchParams.get('email') || '';

  // 3 Tahap Alur Pemulihan Akun:
  // 1: 'search-identity' (Cari Identitas NIM/NIDN/NIP & Kirim OTP ke Email)
  // 2: 'verify-otp' (Hanya Input & Validasi Kode OTP 6 digit)
  // 3: 'new-password' (Input Kata Sandi Baru & Konfirmasi setelah OTP valid)
  const [step, setStep] = useState<'search-identity' | 'verify-otp' | 'new-password'>('search-identity');

  // Tahap 1 State:
  const [inputNomor, setInputNomor] = useState(paramNomor);
  const [verifiedIdentity, setVerifiedIdentity] = useState<VerifiedIdentity | null>(null);
  const [unregisteredInfo, setUnregisteredInfo] = useState<{
    nama: string;
    nomor_identitas: string;
    jenis_identitas?: string;
    nama_pt?: string;
    nama_prodi?: string;
    message?: string;
  } | null>(null);
  const [targetEmail, setTargetEmail] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');

  // Tahap 2 State (OTP):
  const [otp, setOtp] = useState('');

  // Tahap 3 State (Password Baru):
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Error States:
  const [nomorError, setNomorError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');

  // Success state & Timers:
  const [isSuccess, setIsSuccess] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Transitions:
  const [loadingLookup, startLookupTransition] = useTransition();
  const [loadingSend, startSendTransition] = useTransition();
  const [loadingValidateOtp, startValidateOtpTransition] = useTransition();
  const [loadingResetPassword, startResetPasswordTransition] = useTransition();

  // Hitung mundur kirim ulang kode OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Otomatis redirect ke /login setelah reset kata sandi berhasil
  useEffect(() => {
    if (!isSuccess) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push('/login');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSuccess, router]);

  // Deteksi tipe nomor identitas secara dinamis saat diketik
  const cleanedDigits = inputNomor.replace(/\D/g, '');
  const detectedType =
    cleanedDigits.length === 10
      ? 'NIM / NIDN'
      : cleanedDigits.length === 16
        ? 'NUPTK'
        : cleanedDigits.length === 18
          ? 'NIP'
          : inputNomor.includes('@')
            ? 'Email'
            : null;

  // 1. Cari Identitas Civitas UNJ (NIM/NIDN/NIP)
  function handleLookupIdentity(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNomorError('');
    setVerifiedIdentity(null);
    setUnregisteredInfo(null);

    const cleanInput = sanitizeInput(inputNomor).trim();
    if (!cleanInput) {
      setNomorError('Masukkan NIM, NIDN, NIP, atau email civitas Anda.');
      return;
    }

    startLookupTransition(async () => {
      try {
        const res = await fetch('/api/auth/lookup-identity', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: cleanInput })
        });

        const data = await res.json().catch(() => ({}));

        // Jika akun belum pernah terdaftar di database
        if (data.status === 'unregistered' || data.is_registered === false) {
          setUnregisteredInfo({
            nama: data.data?.nama || 'Civitas UNJ',
            nomor_identitas: data.data?.nomor_identitas || cleanInput,
            jenis_identitas: data.data?.jenis_identitas || 'NIM',
            nama_pt: data.data?.nama_pt || 'Universitas Negeri Jakarta',
            nama_prodi: data.data?.nama_prodi || 'Civitas Akademika UNJ',
            message: data.message
          });
          setVerifiedIdentity(null);
          toast.warning('Akun belum terdaftar di sistem KALIBRA.');
          return;
        }

        if (!res.ok || data.status !== 'success' || !data.data) {
          const msg =
            data.message || 'Nomor identitas tidak ditemukan pada basis data civitas UNJ.';
          setNomorError(msg);
          toast.error(msg);
          return;
        }

        const info = data.data as VerifiedIdentity;
        setVerifiedIdentity(info);
        setTargetEmail(info.email || '');
        setMaskedEmail(info.maskedEmail || '');
        toast.success(`Identitas civitas ditemukan: ${info.nama}`);
      } catch {
        toast.error('Terjadi gangguan koneksi saat mencari identitas akun.');
      }
    });
  }

  // 2. Kirim Kode OTP ke Email Terpilih
  function handleSendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEmailError('');

    const cleanEmail = sanitizeInput(targetEmail).trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setEmailError('Masukkan format alamat email yang valid.');
      return;
    }

    startSendTransition(async () => {
      try {
        const res = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleanEmail,
            nomor: verifiedIdentity?.nomor_identitas || inputNomor,
            nama: verifiedIdentity?.nama || ''
          })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || data.status !== 'success') {
          const msg = data.message || 'Gagal mengirim kode verifikasi OTP.';
          setEmailError(msg);
          toast.error(msg);
          return;
        }

        setMaskedEmail(data.data?.maskedEmail || cleanEmail);
        setStep('verify-otp');
        setResendCooldown(60);
        setOtp('');
        setOtpError('');
        toast.success(data.message || 'Kode OTP telah dikirim ke email Anda.');
      } catch {
        toast.error('Terjadi gangguan koneksi saat mengirim kode OTP.');
      }
    });
  }

  // Kirim Ulang Kode OTP (Tahap 2)
  function handleResendOtp() {
    if (resendCooldown > 0 || !targetEmail) return;

    startSendTransition(async () => {
      try {
        const res = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: targetEmail,
            nomor: verifiedIdentity?.nomor_identitas || inputNomor,
            nama: verifiedIdentity?.nama || ''
          })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || data.status !== 'success') {
          toast.error(data.message || 'Gagal mengirim ulang kode OTP.');
          return;
        }

        setResendCooldown(60);
        setOtp('');
        setOtpError('');
        toast.success('Kode OTP baru telah dikirim ke email Anda.');
      } catch {
        toast.error('Gagal mengirim ulang kode OTP.');
      }
    });
  }

  // 3. Validasi Kode OTP Saja (Tahap 2 ➔ Tahap 3)
  function handleValidateOtpOnly(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOtpError('');

    const cleanOtp = sanitizeInput(otp).trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      setOtpError('Masukkan 6 digit kode OTP yang diterima di email.');
      return;
    }

    startValidateOtpTransition(async () => {
      try {
        const res = await fetch('/api/auth/validate-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: targetEmail,
            nomor: verifiedIdentity?.nomor_identitas || inputNomor,
            otp: cleanOtp
          })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || data.status !== 'success') {
          const msg = data.message || 'Kode OTP tidak valid atau kedaluwarsa.';
          setOtpError(msg);
          toast.error(msg);
          return;
        }

        toast.success('Kode OTP berhasil diverifikasi!');
        setStep('new-password');
      } catch {
        toast.error('Terjadi gangguan koneksi saat memverifikasi kode OTP.');
      }
    });
  }

  // 4. Simpan Kata Sandi Baru (Tahap 3 ➔ Sukses)
  function handleSaveNewPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPasswordError('');
    setConfirmError('');

    const cleanPassword = sanitizeInput(password);
    const cleanConfirm = sanitizeInput(confirmPassword);

    if (cleanPassword.length < 8) {
      setPasswordError('Kata sandi baru minimal 8 karakter.');
      return;
    }

    if (cleanPassword !== cleanConfirm) {
      setConfirmError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    startResetPasswordTransition(async () => {
      try {
        const res = await fetch('/api/auth/verify-otp-reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: targetEmail,
            nomor: verifiedIdentity?.nomor_identitas || inputNomor,
            otp: sanitizeInput(otp).trim(),
            password: cleanPassword,
            confirmPassword: cleanConfirm
          })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok || data.status !== 'success') {
          const msg = data.message || 'Gagal memperbarui kata sandi.';
          setPasswordError(msg);
          toast.error(msg);
          return;
        }

        setIsSuccess(true);
        toast.success('Kata sandi Anda berhasil diperbarui!');
      } catch {
        toast.error('Terjadi kesalahan koneksi saat memperbarui kata sandi.');
      }
    });
  }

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

      {/* ─── SISI KIRI (DESKTOP ONLY): BRAND IDENTITAS KALIBRA ─── */}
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

      {/* ─── SISI KANAN: WIZARD RESET KATA SANDI (3 TAHAP TERPISAH) ─── */}
      <div className='relative flex-1 flex flex-col justify-between overflow-y-auto overflow-x-hidden min-h-[calc(100dvh-57px)] lg:min-h-screen px-4 py-6 sm:px-6 lg:p-8'>
        
        {/* DESKTOP TOP BAR (TIDAK LAGI POSISI ABSOLUTE AGAR TIDAK BERBENTURAN) */}
        <div className='hidden lg:flex items-center justify-between pb-4 border-b border-border/40'>
          <div className='flex items-center gap-2 text-xs font-medium text-muted-foreground'>
            <Icons.lock className='size-3.5 text-primary' />
            <span>Pusat Bantuan & Pemulihan Kredensial UNJ</span>
          </div>
          <Link
            href='/login'
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'sm' }),
              'text-xs font-medium text-muted-foreground hover:text-foreground gap-1.5 h-8 px-2.5'
            )}
          >
            <Icons.chevronLeft className='size-3.5' />
            <span>Kembali ke Login</span>
          </Link>
        </div>

        {/* Form Container */}
        <div className='w-full max-w-sm sm:max-w-md mx-auto my-auto py-4 flex flex-col space-y-6'>
          
          {/* STEPPER WIZARD 3 TAHAP BERSIH & RAPI */}
          {!isSuccess && (
            <div className='flex items-center justify-center gap-2 sm:gap-3 py-1 border-b border-border/30 pb-4'>
              {/* Step 1: Identitas */}
              <div className='flex items-center gap-1.5'>
                <span
                  className={cn(
                    'size-6 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                    step === 'search-identity'
                      ? 'bg-primary text-primary-foreground shadow-xs ring-2 ring-primary/20'
                      : 'bg-primary/20 text-primary'
                  )}
                >
                  {step !== 'search-identity' ? <Icons.check className='size-3.5 stroke-[3]' /> : '1'}
                </span>
                <span
                  className={cn(
                    'text-xs transition-colors',
                    step === 'search-identity' ? 'text-foreground font-bold' : 'text-muted-foreground'
                  )}
                >
                  Identitas
                </span>
              </div>

              <div
                className={cn(
                  'h-0.5 w-6 sm:w-8 rounded-full transition-colors',
                  step !== 'search-identity' ? 'bg-primary' : 'bg-muted'
                )}
              />

              {/* Step 2: Kode OTP */}
              <div className='flex items-center gap-1.5'>
                <span
                  className={cn(
                    'size-6 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                    step === 'verify-otp'
                      ? 'bg-primary text-primary-foreground shadow-xs ring-2 ring-primary/20'
                      : step === 'new-password'
                        ? 'bg-primary/20 text-primary'
                        : 'bg-muted text-muted-foreground'
                  )}
                >
                  {step === 'new-password' ? <Icons.check className='size-3.5 stroke-[3]' /> : '2'}
                </span>
                <span
                  className={cn(
                    'text-xs transition-colors',
                    step === 'verify-otp' ? 'text-foreground font-bold' : 'text-muted-foreground'
                  )}
                >
                  Kode OTP
                </span>
              </div>

              <div
                className={cn(
                  'h-0.5 w-6 sm:w-8 rounded-full transition-colors',
                  step === 'new-password' ? 'bg-primary' : 'bg-muted'
                )}
              />

              {/* Step 3: Sandi Baru */}
              <div className='flex items-center gap-1.5'>
                <span
                  className={cn(
                    'size-6 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                    step === 'new-password'
                      ? 'bg-primary text-primary-foreground shadow-xs ring-2 ring-primary/20'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  3
                </span>
                <span
                  className={cn(
                    'text-xs transition-colors',
                    step === 'new-password' ? 'text-foreground font-bold' : 'text-muted-foreground'
                  )}
                >
                  Sandi Baru
                </span>
              </div>
            </div>
          )}

          {!isSuccess ? (
            <>
              {/* ══════════════════════════════════════════════════════════
                  TAHAP 1: CARI IDENTITAS CIVITAS UNJ & KONFIRMASI EMAIL
              ══════════════════════════════════════════════════════════ */}
              {step === 'search-identity' && (
                <div className='space-y-5'>
                  <div className='flex flex-col space-y-1.5 text-center items-center'>
                    <div className='size-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-1'>
                      <Icons.user className='size-5' />
                    </div>
                    <h1 className='text-xl sm:text-2xl font-bold tracking-tight text-foreground'>
                      Pemulihan Akun Civitas
                    </h1>
                    <p className='text-muted-foreground text-xs leading-relaxed max-w-xs sm:max-w-sm'>
                      Masukkan nomor identitas kampus Anda untuk memverifikasi profil sebelum menerima kode keamanan.
                    </p>
                  </div>

                  {/* KASUS A: AKUN BELUM PERNAH REGISTRASI DI SISTEM */}
                  {unregisteredInfo ? (
                    <div className='rounded-xl border border-amber-500/35 bg-amber-500/10 dark:bg-amber-950/25 p-4.5 space-y-3.5 text-left animate-in fade-in-50 duration-200'>
                      <div className='flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 border-b border-amber-500/20 pb-2.5'>
                        <Icons.warning className='size-4 text-amber-600 dark:text-amber-400 shrink-0' />
                        <span>Akun Belum Memiliki Kata Sandi di {APP_NAME}</span>
                      </div>

                      <div className='flex items-start gap-3'>
                        <div className='size-10 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold flex items-center justify-center shrink-0 text-sm'>
                          {unregisteredInfo.nama.charAt(0).toUpperCase()}
                        </div>
                        <div className='flex-1 min-w-0'>
                          <h3 className='font-bold text-sm text-foreground truncate'>
                            {unregisteredInfo.nama}
                          </h3>
                          <p className='text-xs text-muted-foreground font-mono'>
                            {unregisteredInfo.nomor_identitas} · {unregisteredInfo.jenis_identitas || 'NIM'}
                          </p>
                          <p className='text-xs text-muted-foreground mt-0.5 truncate'>
                            {unregisteredInfo.nama_prodi} · {unregisteredInfo.nama_pt}
                          </p>
                        </div>
                      </div>

                      <div className='p-3 rounded-lg bg-background/80 border border-amber-500/25 text-xs text-muted-foreground leading-relaxed'>
                        Nomor identitas ini <strong>belum pernah didaftarkan</strong> di sistem {APP_NAME}. Demi keamanan sistem, pemulihan kata sandi hanya berlaku bagi akun yang telah terdaftar.
                      </div>

                      <div className='flex flex-col sm:flex-row gap-2 pt-1'>
                        <Button
                          type='button'
                          className='w-full font-semibold gap-1.5'
                          onClick={() => {
                            const params = new URLSearchParams({
                              nomor: unregisteredInfo.nomor_identitas,
                              jenis: (unregisteredInfo.jenis_identitas || 'nim').toLowerCase(),
                              nama: unregisteredInfo.nama,
                              prodi: unregisteredInfo.nama_prodi || ''
                            });
                            router.push(`/register?${params.toString()}`);
                          }}
                        >
                          <span>Registrasi Akun Baru</span>
                          <Icons.arrowRight className='size-4' />
                        </Button>
                        <Button
                          type='button'
                          variant='outline'
                          className='w-full sm:w-auto text-xs'
                          onClick={() => {
                            setUnregisteredInfo(null);
                            setInputNomor('');
                          }}
                        >
                          Coba Nomor Lain
                        </Button>
                      </div>
                    </div>
                  ) : !verifiedIdentity ? (
                    <form onSubmit={handleLookupIdentity} className='w-full space-y-4 text-left'>
                      <FieldGroup className='space-y-3.5'>
                        <Field data-invalid={!!nomorError}>
                          <div className='flex items-center justify-between'>
                            <FieldLabel htmlFor='nomor-input'>
                              NIM / NIDN / NIP *
                            </FieldLabel>
                            {detectedType && (
                              <span className='text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20'>
                                {detectedType}
                              </span>
                            )}
                          </div>
                          <div className='relative'>
                            <Input
                              id='nomor-input'
                              name='nomor'
                              type='text'
                              autoComplete='off'
                              value={inputNomor}
                              onChange={(e) => {
                                setInputNomor(e.target.value);
                                if (nomorError) setNomorError('');
                                if (unregisteredInfo) setUnregisteredInfo(null);
                              }}
                              placeholder='Contoh: 1519625001 / 1975...'
                              maxLength={40}
                              disabled={loadingLookup}
                              className='w-full'
                            />
                          </div>
                          {nomorError && <FieldError id='nomor-error'>{nomorError}</FieldError>}
                        </Field>
                      </FieldGroup>

                      <LoadingButton
                        type='submit'
                        loading={loadingLookup}
                        disabled={loadingLookup}
                        className='w-full font-semibold h-11 text-sm mt-2 shadow-xs'
                      >
                        {loadingLookup ? 'Mencari Akun Civitas…' : 'Cek Identitas Akun'}
                      </LoadingButton>

                      <div className='text-center pt-2'>
                        <p className='text-xs text-muted-foreground'>
                          Lupa nomor identitas? Masukkan email terdaftar Anda pada kolom di atas.
                        </p>
                      </div>
                    </form>
                  ) : (
                    /* FORM B: KARTU IDENTITAS TERVERIFIKASI & KONFIRMASI EMAIL */
                    <div className='space-y-4'>
                      {/* Kartu Profil Terverifikasi */}
                      <div className='rounded-xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/20 p-4 space-y-3 transition-all'>
                        <div className='flex items-center justify-between border-b border-emerald-500/15 pb-2.5'>
                          <div className='flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400'>
                            <Icons.circleCheck className='size-4' />
                            <span>Civitas Terverifikasi UNJ</span>
                          </div>
                          <span className='text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'>
                            {verifiedIdentity.jenis_identitas}
                          </span>
                        </div>

                        <div className='flex items-start gap-3 pt-1'>
                          <div className='size-10 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 text-sm'>
                            {verifiedIdentity.nama.charAt(0).toUpperCase()}
                          </div>
                          <div className='flex-1 min-w-0'>
                            <h3 className='font-bold text-sm text-foreground truncate'>
                              {verifiedIdentity.nama}
                            </h3>
                            <p className='text-xs text-muted-foreground font-mono'>
                              {verifiedIdentity.nomor_identitas}
                            </p>
                            <p className='text-xs text-muted-foreground mt-0.5 truncate'>
                              {verifiedIdentity.nama_prodi} · {verifiedIdentity.nama_pt}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Form Konfirmasi Email Tujuan OTP */}
                      <form onSubmit={handleSendOtp} className='w-full space-y-4 text-left'>
                        <FieldGroup className='space-y-3.5'>
                          <Field data-invalid={!!emailError}>
                            <FieldLabel htmlFor='target-email'>
                              Alamat Email Penerima Kode OTP *
                            </FieldLabel>
                            <Input
                              id='target-email'
                              name='email'
                              type='email'
                              autoComplete='email'
                              value={targetEmail}
                              onChange={(e) => {
                                setTargetEmail(e.target.value);
                                if (emailError) setEmailError('');
                              }}
                              placeholder='nama@gmail.com / nama@mhs.unj.ac.id'
                              maxLength={80}
                              disabled={loadingSend}
                              className='w-full'
                            />
                            {emailError ? (
                              <FieldError id='email-error'>{emailError}</FieldError>
                            ) : (
                              <p className='text-[11px] text-muted-foreground mt-1'>
                                Kode verifikasi 6 digit akan dikirim ke alamat email di atas.
                              </p>
                            )}
                          </Field>
                        </FieldGroup>

                        <div className='space-y-2 pt-1'>
                          <LoadingButton
                            type='submit'
                            loading={loadingSend}
                            disabled={loadingSend}
                            className='w-full font-semibold h-11 text-sm shadow-xs'
                          >
                            {loadingSend ? 'Mengirim Kode OTP…' : 'Kirim Kode Verifikasi'}
                          </LoadingButton>

                          <Button
                            type='button'
                            variant='ghost'
                            disabled={loadingSend}
                            onClick={() => {
                              setVerifiedIdentity(null);
                              setNomorError('');
                            }}
                            className='w-full text-xs text-muted-foreground hover:text-foreground h-9'
                          >
                            Bukan akun Anda? Cari nomor lain
                          </Button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAHAP 2: HANYA INPUT & VALIDASI KODE OTP
              ══════════════════════════════════════════════════════════ */}
              {step === 'verify-otp' && (
                <div className='space-y-5'>
                  <div className='flex flex-col space-y-1.5 text-center items-center'>
                    <div className='size-11 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-1'>
                      <Icons.mail className='size-5' />
                    </div>
                    <h1 className='text-xl sm:text-2xl font-bold tracking-tight text-foreground'>
                      Verifikasi Kode OTP
                    </h1>
                    <p className='text-muted-foreground text-xs leading-relaxed max-w-xs sm:max-w-sm'>
                      Kode 6 digit telah dikirim ke{' '}
                      <span className='font-semibold text-foreground'>{maskedEmail}</span>
                      {verifiedIdentity ? ` untuk akun ${verifiedIdentity.nama}.` : '.'}
                    </p>
                  </div>

                  <form onSubmit={handleValidateOtpOnly} className='w-full space-y-4 text-left'>
                    <FieldGroup className='space-y-3.5'>
                      {/* Input OTP 6 Digit Saja */}
                      <Field data-invalid={!!otpError} className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <FieldLabel htmlFor='otp-input'>Kode OTP (6 Digit) *</FieldLabel>
                          <button
                            type='button'
                            onClick={handleResendOtp}
                            disabled={resendCooldown > 0 || loadingSend}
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
                            disabled={loadingValidateOtp}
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
                        loading={loadingValidateOtp}
                        disabled={loadingValidateOtp || otp.length < 6}
                        className='w-full font-semibold h-11 text-sm shadow-xs'
                      >
                        {loadingValidateOtp ? 'Memverifikasi Kode OTP…' : 'Verifikasi Kode OTP'}
                      </LoadingButton>

                      <Button
                        type='button'
                        variant='ghost'
                        disabled={loadingValidateOtp}
                        onClick={() => {
                          setStep('search-identity');
                          setOtp('');
                          setOtpError('');
                        }}
                        className='w-full text-xs text-muted-foreground hover:text-foreground h-9'
                      >
                        Kembali ke Cek Identitas
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════
                  TAHAP 3: HANYA MUNCUL SETELAH OTP TERBUKTI VALID
              ══════════════════════════════════════════════════════════ */}
              {step === 'new-password' && (
                <div className='space-y-5 animate-in fade-in-50 duration-200'>
                  <div className='flex flex-col space-y-1.5 text-center items-center'>
                    <div className='size-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-1'>
                      <Icons.lock className='size-5' />
                    </div>
                    <h1 className='text-xl sm:text-2xl font-bold tracking-tight text-foreground'>
                      Buat Kata Sandi Baru
                    </h1>
                    <p className='text-muted-foreground text-xs leading-relaxed max-w-xs sm:max-w-sm'>
                      Kode verifikasi valid. Silakan tentukan kata sandi baru untuk akun{' '}
                      <span className='font-semibold text-foreground'>{verifiedIdentity?.nama || targetEmail}</span>.
                    </p>
                  </div>

                  <form onSubmit={handleSaveNewPassword} className='w-full space-y-4 text-left'>
                    <FieldGroup className='space-y-3.5'>
                      {/* Kata Sandi Baru */}
                      <Field data-invalid={!!passwordError}>
                        <FieldLabel htmlFor='password'>Kata Sandi Baru *</FieldLabel>
                        <div className='relative w-full'>
                          <Input
                            id='password'
                            name='password'
                            type={showPassword ? 'text' : 'password'}
                            autoComplete='new-password'
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (passwordError) setPasswordError('');
                            }}
                            placeholder='Minimal 8 karakter...'
                            maxLength={64}
                            disabled={loadingResetPassword}
                            className='w-full pr-10'
                          />
                          <button
                            type='button'
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                            className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer'
                          >
                            {showPassword ? <Icons.eyeOff className='size-4' /> : <Icons.eye className='size-4' />}
                          </button>
                        </div>
                        {passwordError && <FieldError id='password-error'>{passwordError}</FieldError>}
                      </Field>

                      {/* Konfirmasi Kata Sandi Baru */}
                      <Field data-invalid={!!confirmError}>
                        <FieldLabel htmlFor='confirmPassword'>Konfirmasi Kata Sandi *</FieldLabel>
                        <div className='relative w-full'>
                          <Input
                            id='confirmPassword'
                            name='confirmPassword'
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete='new-password'
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              if (confirmError) setConfirmError('');
                            }}
                            placeholder='Ulangi kata sandi baru...'
                            maxLength={64}
                            disabled={loadingResetPassword}
                            className='w-full pr-10'
                          />
                          <button
                            type='button'
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi' : 'Tampilkan konfirmasi'}
                            className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer'
                          >
                            {showConfirmPassword ? <Icons.eyeOff className='size-4' /> : <Icons.eye className='size-4' />}
                          </button>
                        </div>
                        {confirmError && <FieldError id='confirm-error'>{confirmError}</FieldError>}
                      </Field>
                    </FieldGroup>

                    <div className='space-y-2 pt-2'>
                      <LoadingButton
                        type='submit'
                        loading={loadingResetPassword}
                        disabled={loadingResetPassword}
                        className='w-full font-semibold h-11 text-sm shadow-xs'
                      >
                        {loadingResetPassword ? 'Menyimpan Kata Sandi…' : 'Simpan Kata Sandi Baru'}
                      </LoadingButton>

                      <Button
                        type='button'
                        variant='ghost'
                        disabled={loadingResetPassword}
                        onClick={() => {
                          setStep('verify-otp');
                          setPassword('');
                          setConfirmPassword('');
                        }}
                        className='w-full text-xs text-muted-foreground hover:text-foreground h-9'
                      >
                        Kembali ke Kode OTP
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </>
          ) : (
            /* ─── TAHAP SUKSES: ANIMASI & OTOMATIS REDIRECT ─── */
            <div className='flex flex-col items-center text-center space-y-4 py-6'>
              <div className='size-14 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center animate-in zoom-in-50 duration-300'>
                <Icons.circleCheck className='size-8' />
              </div>
              <div className='space-y-1'>
                <h2 className='text-xl font-bold tracking-tight text-foreground'>
                  Kata Sandi Berhasil Diperbarui!
                </h2>
                <p className='text-xs text-muted-foreground max-w-xs leading-relaxed'>
                  Kata sandi baru Anda telah aktif. Mengalihkan ke halaman masuk dalam{' '}
                  <span className='font-bold text-foreground'>{countdown}</span> detik...
                </p>
              </div>

              <Link
                href='/login'
                className={cn(buttonVariants({ variant: 'default' }), 'w-full font-semibold h-11 text-sm mt-3')}
              >
                Masuk Sekarang
              </Link>
            </div>
          )}

          {/* Footer Backlink */}
          {!isSuccess && (
            <div className='text-center pt-2'>
              <p className='text-xs text-muted-foreground'>
                Sudah ingat kata sandi Anda?{' '}
                <Link href='/login' className='text-primary font-semibold hover:underline'>
                  Masuk di sini
                </Link>
              </p>
            </div>
          )}
        </div>

        {/* Footer Text */}
        <div className='mt-8 text-center'>
          <p className='text-[11px] text-muted-foreground/70'>
            Sistem Autentikasi Terintegrasi Subbagian Umum & Sarana Prasarana FT UNJ
          </p>
        </div>
      </div>
    </div>
  );
}
