'use client';

import * as React from 'react';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { LoadingButton } from '@/components/ui/loading-button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';
import { APP_NAME } from '@/lib/brand';

export interface ProfileData {
  nama: string;
  email: string;
  telepon: string;
  nip: string;
  role: string;
  unit: string;
  initials: string;
  fakultas?: string;
  prodi?: string;
  angkatan?: string;
  statusAkun?: string;
  bergabungSejak?: string;
  jenjang?: string;
  semester?: string;
  kampus?: string;
  dosenPA?: string;
  lokasiRutin?: string;
  statusRegistrasi?: string;
  berlakuHingga?: string;
}

interface ProfilePageContentProps {
  initialData: ProfileData;
}

export default function ProfilePageContent({ initialData }: ProfilePageContentProps) {
  const [data, setData] = React.useState<ProfileData>(initialData);
  const [isSaving, setIsSaving] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState(false);

  // Form state
  const [email, setEmail] = React.useState(initialData.email);
  const [telepon, setTelepon] = React.useState(initialData.telepon);
  const [lokasiRutin, setLokasiRutin] = React.useState(
    initialData.lokasiRutin || 'Gedung Kuliah & Lab Komputer FT Lt. 3'
  );

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !telepon.trim()) {
      toast.error('Email dan nomor WhatsApp wajib diisi.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomor_hp: telepon.trim()
        })
      });
      if (!res.ok) {
        throw new Error('Gagal menyimpan ke server');
      }
      setData((prev) => ({
        ...prev,
        email: email.trim(),
        telepon: telepon.trim(),
        lokasiRutin: lokasiRutin.trim()
      }));
      toast.success('Perubahan data kontak berhasil disimpan.');
    } catch {
      toast.error('Gagal menyimpan perubahan kontak.');
    } finally {
      setIsSaving(false);
    }
  };

  const copyNip = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(data.nip);
      setCopiedId(true);
      toast.success(`Nomor induk ${data.nip} disalin ke clipboard.`);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6 max-w-4xl mx-auto w-full pb-10'>
        {/* ─── HEADER HALAMAN ─── */}
        <div className='space-y-1 border-b border-border/60 pb-5'>
          <h1 className='text-2xl font-bold tracking-tight text-foreground'>Profil Pengguna</h1>
          <p className='text-sm text-muted-foreground'>
            Kelola data pribadi, informasi kontak penanganan fasilitas, dan keamanan akun Anda.
          </p>
        </div>

        {/* ─── KARTU IDENTITAS RINGKAS & PROFESIONAL ─── */}
        <div className='rounded-xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5'>
          <div className='flex items-center gap-4'>
            {/* Avatar Inisial */}
            <div className='size-14 sm:size-16 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-xl flex items-center justify-center shrink-0 select-none'>
              {data.initials}
            </div>

            {/* Nama & Afiliasi */}
            <div className='space-y-1'>
              <div className='flex items-center gap-2 flex-wrap'>
                <h2 className='text-lg font-bold text-foreground'>{data.nama}</h2>
                <Badge variant='outline' className='text-xs font-medium'>
                  {data.role}
                </Badge>
              </div>

              <p className='text-xs sm:text-sm text-muted-foreground'>
                {data.fakultas || 'Fakultas Teknik (FT)'} • {data.prodi || data.unit}
              </p>

              <div className='flex items-center gap-2.5 pt-1 flex-wrap'>
                <button
                  type='button'
                  onClick={copyNip}
                  className='inline-flex items-center gap-1.5 font-mono text-xs px-2 py-0.5 rounded-md bg-muted hover:bg-muted/80 text-foreground transition-colors cursor-pointer border border-border/60'
                  title='Klik untuk menyalin nomor induk'
                >
                  <span className='text-muted-foreground font-sans text-[11px]'>ID:</span>
                  <span>{data.nip}</span>
                  {copiedId ? (
                    <Icons.check className='size-3 text-emerald-600' />
                  ) : (
                    <Icons.copy className='size-3 text-muted-foreground' />
                  )}
                </button>

                <span className='inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400'>
                  <Icons.check className='size-3' />
                  <span>{data.statusAkun || 'Akun Aktif SIAKAD'}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── TABS PENGATURAN FOKUS (Profil & Keamanan, terpisah dari Notifikasi) ─── */}
        <Tabs defaultValue='profil' className='w-full space-y-6'>
          <TabsList className='grid grid-cols-2 w-full max-w-xs h-9'>
            <TabsTrigger value='profil' className='text-xs font-semibold gap-1.5'>
              <Icons.user className='size-3.5' />
              <span>Data Kontak</span>
            </TabsTrigger>
            <TabsTrigger value='keamanan' className='text-xs font-semibold gap-1.5'>
              <Icons.lock className='size-3.5' />
              <span>Keamanan</span>
            </TabsTrigger>
          </TabsList>

          {/* ════ TAB 1: FORM DATA PROFIL & KONTAK ════ */}
          <TabsContent value='profil' className='space-y-6 mt-0'>
            <form onSubmit={handleSaveContact} className='space-y-6'>
              {/* Bagian 1: Data Akademik / Kepegawaian (Read-Only) */}
              <div className='rounded-xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4'>
                <div className='border-b border-border/60 pb-3'>
                  <h3 className='text-sm font-bold text-foreground'>Data Identitas Institusi</h3>
                  <p className='text-xs text-muted-foreground mt-0.5'>
                    Data resmi yang tersinkronisasi dari basis data universitas (SIAKAD / SIMPEG).
                  </p>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs'>
                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='profil-nama'
                      className='text-xs font-semibold text-muted-foreground'
                    >
                      Nama Lengkap
                    </Label>
                    <Input
                      id='profil-nama'
                      value={data.nama}
                      disabled
                      className='bg-muted/60 cursor-not-allowed opacity-80 text-xs'
                    />
                  </div>

                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='profil-nip'
                      className='text-xs font-semibold text-muted-foreground'
                    >
                      Nomor Induk (NIM / NIP)
                    </Label>
                    <Input
                      id='profil-nip'
                      value={data.nip}
                      disabled
                      className='bg-muted/60 cursor-not-allowed opacity-80 text-xs font-mono'
                    />
                  </div>

                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='profil-fakultas'
                      className='text-xs font-semibold text-muted-foreground'
                    >
                      Fakultas / Unit Kerja
                    </Label>
                    <Input
                      id='profil-fakultas'
                      value={data.fakultas || 'Fakultas Teknik (FT)'}
                      disabled
                      className='bg-muted/60 cursor-not-allowed opacity-80 text-xs'
                    />
                  </div>

                  <div className='space-y-1.5'>
                    <Label
                      htmlFor='profil-prodi'
                      className='text-xs font-semibold text-muted-foreground'
                    >
                      Program Studi
                    </Label>
                    <Input
                      id='profil-prodi'
                      value={data.prodi || data.unit}
                      disabled
                      className='bg-muted/60 cursor-not-allowed opacity-80 text-xs'
                    />
                  </div>
                </div>
              </div>

              {/* Bagian 2: Kontak Koordinasi Fasilitas (Dapat Diubah) */}
              <div className='rounded-xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4'>
                <div className='border-b border-border/60 pb-3'>
                  <h3 className='text-sm font-bold text-foreground'>
                    Kontak Koordinasi &amp; Lokasi
                  </h3>
                  <p className='text-xs text-muted-foreground mt-0.5'>
                    Saluran aktif yang digunakan tim teknisi Sarpras FT UNJ untuk konfirmasi penanganan sarpras
                    di lokasi.
                  </p>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='profil-email' className='text-xs font-semibold'>
                      Email Institusi / Koordinasi *
                    </Label>
                    <Input
                      id='profil-email'
                      type='email'
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className='text-xs'
                    />
                  </div>

                  <div className='space-y-1.5'>
                    <Label htmlFor='profil-telepon' className='text-xs font-semibold'>
                      Nomor WhatsApp Aktif *
                    </Label>
                    <Input
                      id='profil-telepon'
                      type='tel'
                      value={telepon}
                      onChange={(e) => setTelepon(e.target.value)}
                      required
                      className='text-xs font-mono'
                    />
                  </div>

                  <div className='space-y-1.5 sm:col-span-2'>
                    <Label htmlFor='profil-lokasi' className='text-xs font-semibold'>
                      Lokasi / Ruang Utama Sering Beraktivitas
                    </Label>
                    <Input
                      id='profil-lokasi'
                      value={lokasiRutin}
                      onChange={(e) => setLokasiRutin(e.target.value)}
                      placeholder='Contoh: Gedung Kuliah & Lab Komputer FT Lt. 3'
                      className='text-xs'
                    />
                  </div>
                </div>

                <div className='pt-2 flex items-center justify-end'>
                  <LoadingButton
                    type='submit'
                    size='sm'
                    loading={isSaving}
                    className='text-xs font-semibold'
                  >
                    <Icons.check className='mr-1.5 size-3.5' />
                    <span>Simpan Perubahan Kontak</span>
                  </LoadingButton>
                </div>
              </div>
            </form>
          </TabsContent>

          {/* ════ TAB 2: KEAMANAN & AKUN SSO ════ */}
          <TabsContent value='keamanan' className='space-y-5 mt-0'>
            {/* Status Autentikasi */}
            <div className='rounded-xl border border-border/80 bg-card p-5 sm:p-6 shadow-2xs space-y-4'>
              <div className='border-b border-border/60 pb-3'>
                <h3 className='text-sm font-bold text-foreground'>
                  Autentikasi Single Sign-On (SSO UNJ)
                </h3>
                <p className='text-xs text-muted-foreground mt-0.5'>
                  Portal {APP_NAME} terintegrasi dengan akun terpusat universitas.
                </p>
              </div>

              <div className='space-y-3 text-xs'>
                <div className='flex items-center justify-between py-2 border-b border-border/40'>
                  <div>
                    <p className='font-semibold text-foreground'>Status Koneksi SSO</p>
                    <p className='text-[11px] text-muted-foreground'>
                      Terhubung ke server otentikasi kampus.
                    </p>
                  </div>
                  <Badge
                    variant='outline'
                    className='text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
                  >
                    Terhubung
                  </Badge>
                </div>

                <div className='flex items-center justify-between py-2 border-b border-border/40'>
                  <div>
                    <p className='font-semibold text-foreground'>Pembaruan Kata Sandi</p>
                    <p className='text-[11px] text-muted-foreground'>
                      Kata sandi portal ini sama dengan akun SIAKAD / SIMPEG Anda.
                    </p>
                  </div>
                  <Link
                    href='/lupa-kata-sandi'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline'
                  >
                    <span>Pusat Bantuan Sandi</span>
                    <Icons.externalLink className='size-3' />
                  </Link>
                </div>

                <div className='flex items-center justify-between py-2'>
                  <div>
                    <p className='font-semibold text-foreground'>Sesi Aktif Saat Ini</p>
                    <p className='text-[11px] text-muted-foreground'>
                      Desktop Web Browser (Sesi Aktif)
                    </p>
                  </div>
                  <Badge variant='outline' className='text-[10px]'>
                    Aktif
                  </Badge>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
