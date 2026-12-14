'use client';

import * as React from 'react';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Icons } from '@/components/icons';
import { StatusBadge } from '@/features/role-common/components/status-badge';
import {
  getReportStatusLabel,
  normalizeReportStatus
} from '@/lib/constants/report-status';
import { LaporanItem } from '@/lib/mock/unj-fix';
import { fetchLaporanById } from '@/lib/laporan-client';
import { APP_NAME } from '@/lib/brand';
import { toast } from 'sonner';

interface DetailRiwayatClientProps {
  id: string;
}

// Warna urgensi
function getUrgencyBadge(prioritas?: string) {
  switch (prioritas) {
    case 'Darurat':
      return <Badge variant='destructive' className='text-xs'>Urgensi Darurat</Badge>;
    case 'Tinggi':
      return <Badge className='bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 text-xs'>Urgensi Tinggi</Badge>;
    case 'Sedang':
      return <Badge className='bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30 text-xs'>Urgensi Sedang</Badge>;
    default:
      return <Badge variant='outline' className='text-xs'>Urgensi Standar</Badge>;
  }
}

function handlePrint() {
  if (typeof window !== 'undefined') {
    window.print();
  }
}

export default function DetailRiwayatClient({ id }: DetailRiwayatClientProps) {
  const [copied, setCopied] = React.useState(false);
  const [photoZoom, setPhotoZoom] = React.useState(false);
  const [report, setReport] = React.useState<LaporanItem | null | undefined>(undefined);

  React.useEffect(() => {
    let active = true;
    fetchLaporanById(id)
      .then((item) => {
        if (active) setReport(item);
      })
      .catch(() => {
        if (active) setReport(null);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Tautan tiket laporan disalin ke clipboard!');
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleCopyId = () => {
    if (report && typeof window !== 'undefined') {
      navigator.clipboard.writeText(report.id);
      toast.success(`ID Laporan ${report.id} disalin!`);
    }
  };

  if (report === undefined) {
    return (
      <PageContainer>
        <div className='flex flex-1 items-center justify-center py-20 text-sm text-muted-foreground'>
          Memuat detail tiket laporan dari database...
        </div>
      </PageContainer>
    );
  }

  // State jika ID laporan tidak ditemukan
  if (!report) {
    return (
      <PageContainer>
        <div className='flex flex-1 flex-col items-center justify-center py-16 text-center space-y-4 max-w-md mx-auto'>
          <div className='size-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center'>
            <Icons.warning className='size-7' />
          </div>
          <div className='space-y-1.5'>
            <h2 className='text-xl font-bold tracking-tight'>Laporan Tidak Ditemukan</h2>
            <p className='text-xs sm:text-sm text-muted-foreground leading-relaxed'>
              ID tiket <span className='font-mono font-semibold text-foreground'>{id}</span> tidak terdaftar dalam basis data sistem {APP_NAME}. Pastikan format ID tiket sudah sesuai.
            </p>
          </div>
          <div className='pt-2 flex items-center gap-2'>
            <Button
              variant='outline'
              render={<Link href='/pelapor/riwayat' aria-label='Kembali ke Riwayat' />}
              size='sm'
            >
              <Icons.chevronLeft className='mr-1.5 size-4' />
              Kembali ke Daftar Riwayat
            </Button>
            <Button
              render={<Link href='/pelapor/buat-laporan' aria-label='Buat Laporan Baru' />}
              size='sm'
            >
              <Icons.add className='mr-1.5 size-4' />
              Buat Laporan Baru
            </Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  // Status alur pengerjaan (6 status resmi)
  const normalizedStatus = normalizeReportStatus(report.status);
  const isMenunggu = normalizedStatus === 'MENUNGGU_VERIFIKASI';
  const isDiproses =
    normalizedStatus === 'DITUGASKAN' || normalizedStatus === 'DALAM_PERBAIKAN';
  const isMenungguPersetujuan = normalizedStatus === 'MENUNGGU_PERSETUJUAN';
  const isSelesai = normalizedStatus === 'SELESAI';
  const isDitolak = normalizedStatus === 'DITOLAK';

  return (
    <PageContainer>
      {/* Max-Width Container: Rapi, Padat, Tidak Melar / Longgar di Layar Lebar */}
      <div className='mx-auto w-full max-w-6xl space-y-4.5 pb-8 pt-1'>
        
        {/* TOP BAR: Navigasi Breadcrumb & Tombol Aksi Cepat */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              render={<Link href='/pelapor/riwayat' aria-label='Kembali' />}
              className='h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground'
            >
              <Icons.chevronLeft className='size-3.5 mr-1' />
              Daftar Riwayat
            </Button>
            <Separator orientation='vertical' className='h-4' />
            <div className='flex items-center gap-1.5'>
              <span className='text-xs text-muted-foreground hidden sm:inline'>Tiket:</span>
              <button
                type='button'
                onClick={handleCopyId}
                title='Klik untuk salin ID tiket'
                className='font-mono text-xs font-bold text-foreground hover:text-primary transition-colors flex items-center gap-1 bg-muted/60 px-2 py-0.5 rounded-md border border-border/70 cursor-pointer'
              >
                <span>{report.id}</span>
                <Icons.copy className='size-3 opacity-60' />
              </button>
            </div>
          </div>

          {/* Action Tools */}
          <div className='flex items-center gap-2 flex-wrap'>
            <Button
              variant='outline'
              size='sm'
              onClick={handleCopyLink}
              className='h-8 text-xs'
              title='Salin tautan tiket untuk dibagikan'
            >
              {copied ? (
                <>
                  <Icons.check className='mr-1.5 size-3.5 text-emerald-500' />
                  Tersalin!
                </>
              ) : (
                <>
                  <Icons.share className='mr-1.5 size-3.5' />
                  Salin Tautan
                </>
              )}
            </Button>

            <Button
              variant='outline'
              size='sm'
              onClick={handlePrint}
              className='h-8 text-xs'
              title='Cetak lembar bukti tiket resmi Sarpras FT UNJ'
            >
              <Icons.printer className='mr-1.5 size-3.5' />
              Cetak Tiket
            </Button>

            {isSelesai && (
              <Button
                size='sm'
                render={<Link href={`/pelapor/feedback?id=${report.id}`} aria-label='Beri Feedback' />}
                className='h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white'
              >
                <Icons.star className='mr-1.5 size-3.5 fill-white text-white' />
                Feedback Layanan
              </Button>
            )}
          </div>
        </div>

        {/* HERO CARD: Ringkasan Judul Masalah & Alur Terpadu */}
        <Card className='border-border/80 shadow-xs overflow-hidden'>
          <CardHeader className='p-4 sm:p-5 space-y-2.5 bg-muted/20'>
            <div className='flex flex-wrap items-center justify-between gap-2.5'>
              <div className='flex items-center gap-2 flex-wrap'>
                <span className='font-mono text-xs font-bold text-muted-foreground tracking-wider bg-background px-2 py-0.5 rounded-md border border-border/80'>
                  {report.id}
                </span>
                <StatusBadge status={report.status} />
                <Badge variant='outline' className='text-xs'>
                  {report.kategori}
                </Badge>
                {getUrgencyBadge(report.prioritas)}
              </div>

              <div className='flex items-center gap-1.5 text-xs text-muted-foreground font-medium'>
                <Icons.calendar className='size-3.5' />
                <span>Diajukan {report.tanggal}</span>
              </div>
            </div>

            <div>
              <h1 className='text-lg sm:text-xl font-bold tracking-tight text-foreground leading-snug'>
                {report.judul}
              </h1>
              <div className='flex items-center gap-2 pt-1 text-xs text-muted-foreground flex-wrap'>
                <span className='flex items-center gap-1'>
                  <Icons.building className='size-3.5 text-primary' />
                  <strong className='text-foreground'>{report.gedung}</strong>
                </span>
                <span>•</span>
                <span>{report.ruang}</span>
                <span>•</span>
                <span>Kampus A Rawamangun UNJ</span>
              </div>
            </div>
          </CardHeader>

          {/* COMPACT STEPPER: Garis Alur Terhubung & Hemat Ruang */}
          <CardContent className='p-4 sm:p-5 border-t border-border/60 bg-background'>
            <div className='space-y-3'>
              <div className='flex items-center justify-between text-[11px] font-semibold text-muted-foreground uppercase tracking-wider'>
                <span>Alur Penanganan Subbagian Umum & Sarana Prasarana FT UNJ</span>
                <span className='text-[11px] font-medium normal-case text-primary'>
                  {isDitolak
                    ? 'Laporan Ditolak'
                    : getReportStatusLabel(normalizedStatus)}
                </span>
              </div>

              {/* 4 Connected Stepper Cards */}
              <div className='grid grid-cols-2 md:grid-cols-4 gap-2.5'>
                {/* Step 1 */}
                <div className='p-2.5 rounded-lg border border-emerald-500/40 bg-emerald-500/5 transition-colors'>
                  <div className='flex items-center gap-1.5 mb-1'>
                    <div className='size-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0'>
                      <Icons.check className='size-3 stroke-[3]' />
                    </div>
                    <span className='text-xs font-bold text-foreground truncate'>1. Laporan Masuk</span>
                  </div>
                  <p className='text-[11px] text-muted-foreground truncate'>
                    Diterima ({report.tanggal})
                  </p>
                </div>

                {/* Step 2 */}
                <div
                  className={`p-2.5 rounded-lg border transition-colors ${
                    !isMenunggu
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-primary/50 bg-primary/5 shadow-2xs'
                  }`}
                >
                  <div className='flex items-center gap-1.5 mb-1'>
                    <div
                      className={`size-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                        !isMenunggu
                          ? 'bg-emerald-500 text-white'
                          : 'bg-primary text-primary-foreground animate-pulse'
                      }`}
                    >
                      {!isMenunggu ? (
                        <Icons.check className='size-3 stroke-[3]' />
                      ) : (
                        <span>2</span>
                      )}
                    </div>
                    <span className='text-xs font-bold text-foreground truncate'>2. Verifikasi Sarpras FT UNJ</span>
                  </div>
                  <p className='text-[11px] text-muted-foreground truncate'>
                    {!isMenunggu ? 'SPK Diterbitkan' : 'Validasi Urgensi'}
                  </p>
                </div>

                {/* Step 3 */}
                <div
                  className={`p-2.5 rounded-lg border transition-colors ${
                    isSelesai || isMenungguPersetujuan
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : isDiproses
                      ? 'border-primary/60 bg-primary/10 shadow-2xs'
                      : 'border-border/60 bg-muted/20 opacity-75'
                  }`}
                >
                  <div className='flex items-center gap-1.5 mb-1'>
                    <div
                      className={`size-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                        isSelesai || isMenungguPersetujuan
                          ? 'bg-emerald-500 text-white'
                          : isDiproses
                          ? 'bg-primary text-primary-foreground animate-pulse'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {isSelesai || isMenungguPersetujuan ? (
                        <Icons.check className='size-3 stroke-[3]' />
                      ) : (
                        <Icons.tools className='size-2.5' />
                      )}
                    </div>
                    <span className='text-xs font-bold text-foreground truncate'>3. Pengerjaan</span>
                  </div>
                  <p className='text-[11px] text-muted-foreground truncate'>
                    {report.teknisiNama || 'Regu Teknisi Sarpras FT UNJ'}
                  </p>
                </div>

                {/* Step 4 */}
                <div
                  className={`p-2.5 rounded-lg border transition-colors ${
                    isSelesai
                      ? 'border-emerald-500/50 bg-emerald-500/10 shadow-2xs'
                      : isMenungguPersetujuan
                        ? 'border-primary/50 bg-primary/5 shadow-2xs'
                        : 'border-border/60 bg-muted/20 opacity-60'
                  }`}
                >
                  <div className='flex items-center gap-1.5 mb-1'>
                    <div
                      className={`size-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                        isSelesai
                          ? 'bg-emerald-500 text-white'
                          : isMenungguPersetujuan
                            ? 'bg-primary text-primary-foreground animate-pulse'
                            : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {isSelesai ? (
                        <Icons.check className='size-3 stroke-[3]' />
                      ) : (
                        <span>4</span>
                      )}
                    </div>
                    <span className='text-xs font-bold text-foreground truncate'>4. Persetujuan &amp; Selesai</span>
                  </div>
                  <p className='text-[11px] text-muted-foreground truncate'>
                    {isSelesai
                      ? 'Disetujui Pimpinan'
                      : isMenungguPersetujuan
                        ? 'Menunggu ACC Pimpinan'
                        : 'Verifikasi Akhir'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2-COLUMN BALANCED GRID: Proporsional, Padat, Rapi */}
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-4.5'>
          
          {/* KOLOM KIRI (7 Kolom) — Konten Utama Laporan */}
          <div className='lg:col-span-7 space-y-4.5'>
            {/* Card Deskripsi & Bukti Foto */}
            <Card className='border-border/80 shadow-xs'>
              <CardHeader className='p-4 pb-2.5'>
                <div className='flex items-center gap-2'>
                  <div className='size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                    <Icons.page className='size-3.5' />
                  </div>
                  <div>
                    <CardTitle className='text-sm font-bold'>Rincian Kendala Fasilitas</CardTitle>
                    <CardDescription className='text-xs'>
                      Deskripsi keluhan yang disampaikan saat pengajuan tiket.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className='p-4 pt-1 space-y-3'>
                <div className='rounded-lg border border-border/80 bg-muted/25 p-3.5 text-xs sm:text-sm leading-relaxed text-foreground'>
                  <p className='font-medium whitespace-pre-line'>
                    {report.deskripsi}
                  </p>
                </div>

                {/* Bukti Foto / Dokumentasi Lapangan */}
                <div className='rounded-lg border border-dashed border-border/80 p-3 bg-muted/10 flex items-center gap-3.5'>
                  <div
                    role='button'
                    tabIndex={0}
                    onClick={() => setPhotoZoom(!photoZoom)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPhotoZoom(!photoZoom);
                      }
                    }}
                    className='size-20 rounded-lg bg-muted/40 border border-border/70 flex flex-col items-center justify-center text-muted-foreground hover:border-primary/60 hover:text-primary transition-all cursor-pointer shrink-0 relative overflow-hidden group shadow-2xs'
                    title='Klik untuk memperbesar foto dokumentasi'
                  >
                    <Icons.media className='size-6 mb-1 group-hover:scale-110 transition-transform' />
                    <span className='text-[9px] font-semibold text-center'>Bukti Foto</span>
                  </div>

                  <div className='space-y-1 text-xs'>
                    <div className='font-semibold text-foreground flex items-center gap-1.5'>
                      <span>Dokumentasi Kerusakan</span>
                      <Badge variant='outline' className='text-[10px] h-4 font-normal'>
                        Geo-Tag UNJ
                      </Badge>
                    </div>
                    <p className='text-muted-foreground leading-snug text-[11px]'>
                      Foto fisik telah dicocokkan dengan data sarpras Gedung {report.gedung} {report.ruang}.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card Pengerjaan & Tindakan Teknisi Sarpras FT UNJ */}
            <Card className='border-border/80 shadow-xs'>
              <CardHeader className='p-4 pb-2.5'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <div className='size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                      <Icons.tools className='size-3.5' />
                    </div>
                    <div>
                      <CardTitle className='text-sm font-bold'>Catatan Penanganan Teknisi Sarpras FT UNJ</CardTitle>
                      <CardDescription className='text-xs'>
                        Laporan tindakan teknis pengerjaan di lapangan.
                      </CardDescription>
                    </div>
                  </div>
                  {report.teknisiNama && (
                    <Badge variant='outline' className='text-[11px] border-primary/40 text-primary'>
                      Regu Teknisi Siaga
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className='p-4 pt-1 space-y-3 text-xs'>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
                  <div className='p-2.5 rounded-lg border border-border/70 bg-muted/20 space-y-0.5'>
                    <span className='text-[10px] font-medium text-muted-foreground block uppercase tracking-wider'>
                      Teknisi Penanggung Jawab
                    </span>
                    <span className='font-bold text-xs text-foreground block truncate'>
                      {report.teknisiNama || 'Dalam Penjadwalan Sarpras FT UNJ'}
                    </span>
                    <span className='text-[10px] text-muted-foreground block truncate'>
                      Divisi Pemeliharaan Sarpras Kampus
                    </span>
                  </div>

                  <div className='p-2.5 rounded-lg border border-border/70 bg-muted/20 space-y-0.5'>
                    <span className='text-[10px] font-medium text-muted-foreground block uppercase tracking-wider'>
                      Kesiapan Suku Cadang
                    </span>
                    <span className='font-bold text-xs text-foreground block truncate'>
                      {isSelesai
                        ? 'Penggantian Selesai'
                        : isDiproses
                        ? 'Tersedia di Workshop'
                        : 'Menunggu Asesmen'}
                    </span>
                    <span className='text-[10px] text-muted-foreground block truncate'>
                      Gudang Logistik Pusat Kampus A
                    </span>
                  </div>
                </div>

                <div className='rounded-lg border border-border/80 bg-background p-3 space-y-1.5'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='font-bold text-foreground flex items-center gap-1.5'>
                      <Icons.check className='size-3 text-primary' />
                      Log Tindakan Langsung Lapangan
                    </span>
                    <span className='text-[10px] text-muted-foreground font-mono'>
                      Status: {report.status}
                    </span>
                  </div>
                  <p className='text-xs text-muted-foreground leading-relaxed italic'>
                    &ldquo;{report.catatanTeknisi || 'Laporan pengerjaan resmi akan diisi langsung oleh teknisi saat tindakan perbaikan berlangsung di lokasi.'}&rdquo;
                  </p>
                </div>

                {/* Garansi Layanan */}
                <div className='flex items-center gap-2 p-2.5 rounded-lg bg-primary/5 border border-primary/20 text-[11px] text-muted-foreground'>
                  <Icons.shieldCheck className='size-4 text-primary shrink-0' />
                  <span>
                    <strong>Garansi Layanan Subbagian Umum & Sarana Prasarana FT UNJ:</strong> Masa observasi 7 hari. Jika kendala berulang, tiket dapat dibuka kembali.
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Card Feedback Layanan (Jika Selesai) */}
            {isSelesai && (
              <Card className='border-emerald-500/40 bg-emerald-50/20 dark:bg-emerald-950/10 shadow-xs'>
                <CardHeader className='p-4 pb-2'>
                  <div className='flex items-center gap-2'>
                    <div className='size-6 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0'>
                      <Icons.star className='size-3.5 fill-current' />
                    </div>
                    <div>
                      <CardTitle className='text-sm font-bold text-emerald-950 dark:text-emerald-200'>
                        Ulasan &amp; Kepuasan Pelapor
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        Penilaian kualitas hasil perbaikan fasilitas.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className='p-4 pt-1'>
                  {report.feedback ? (
                    <div className='rounded-lg border border-emerald-500/30 bg-background/80 p-3 space-y-1.5'>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-1'>
                          <div className='flex items-center text-amber-500'>
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Icons.star
                                key={idx}
                                className={`size-3.5 ${
                                  idx < report.feedback!.rating
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'text-muted-foreground/30'
                                }`}
                              />
                            ))}
                          </div>
                          <span className='font-bold text-xs text-foreground'>
                            {report.feedback.rating}/5
                          </span>
                        </div>
                        <span className='text-[10px] text-muted-foreground'>
                          Direview {report.feedback.tanggal}
                        </span>
                      </div>
                      <p className='text-xs text-foreground/90 italic pt-0.5'>
                        &ldquo;{report.feedback.komentar}&rdquo;
                      </p>
                    </div>
                  ) : (
                    <div className='rounded-lg border border-dashed border-emerald-500/40 p-3 bg-background/70 text-center space-y-2'>
                      <p className='text-xs text-muted-foreground'>
                        Laporan ini telah selesai diperbaiki! Bagikan ulasan Anda demi peningkatan mutu sarpras kampus.
                      </p>
                      <Button
                        size='sm'
                        render={<Link href={`/pelapor/feedback?id=${report.id}`} aria-label='Tulis Ulasan' />}
                        className='h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white'
                      >
                        <Icons.star className='mr-1.5 size-3' />
                        Beri Ulasan Layanan
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* KOLOM KANAN (5 Kolom) — Panel Metadata & Pengendali Terpadu */}
          <div className='lg:col-span-5 space-y-4.5'>
            
            {/* UNIFIED PANEL: Lokasi & Data Sivitas Pelapor dalam 1 Card Rapi */}
            <Card className='border-border/80 shadow-xs'>
              <CardHeader className='p-4 pb-2.5'>
                <div className='flex items-center gap-2'>
                  <div className='size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                    <Icons.building className='size-3.5' />
                  </div>
                  <div>
                    <CardTitle className='text-sm font-bold'>Informasi Lokasi &amp; Pelapor</CardTitle>
                    <CardDescription className='text-xs'>
                      Detail sarana fisik dan identitas pengaju.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className='p-4 pt-1 space-y-3.5 text-xs'>
                {/* Bagian Lokasi */}
                <div className='space-y-1.5'>
                  <span className='text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block'>
                    Lokasi Sarana Kampus
                  </span>
                  <div className='rounded-lg border border-border/60 bg-muted/20 p-2.5 space-y-1'>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Gedung:</span>
                      <span className='font-bold text-foreground text-right'>{report.gedung}</span>
                    </div>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Lantai &amp; Ruang:</span>
                      <span className='font-semibold text-foreground text-right'>{report.lantai || 'Lantai 1'} • {report.ruang}</span>
                    </div>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Kompleks:</span>
                      <span className='font-medium text-foreground'>Kampus A Rawamangun</span>
                    </div>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Jam Akses:</span>
                      <span className='font-medium text-foreground'>07.00 - 18.00 WIB</span>
                    </div>
                  </div>
                </div>

                {/* Bagian Identitas Pelapor */}
                <div className='space-y-1.5'>
                  <span className='text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block'>
                    Data Sivitas Pelapor
                  </span>
                  <div className='rounded-lg border border-border/60 bg-muted/20 p-2.5 space-y-1'>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Nama Pelapor:</span>
                      <span className='font-bold text-foreground text-right'>{report.pelaporNama}</span>
                    </div>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Email Sivitas:</span>
                      <span className='font-mono text-[11px] text-foreground text-right truncate max-w-[160px]' title={report.pelaporEmail}>
                        {report.pelaporEmail}
                      </span>
                    </div>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Nomor WhatsApp:</span>
                      <span className='font-mono text-foreground'>{report.pelaporTelepon}</span>
                    </div>
                    <div className='flex justify-between items-center py-0.5'>
                      <span className='text-muted-foreground'>Status Sivitas:</span>
                      <Badge variant='outline' className='text-[10px] h-4 bg-emerald-500/10 text-emerald-600 border-emerald-500/20'>
                        Sivitas UNJ Terverifikasi
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className='p-2 rounded-md bg-muted/40 border border-border/60 text-[11px] text-muted-foreground leading-tight'>
                  <span>Akses kunci ruangan dikoordinasikan melalui piket keamanan lantai 1 Gedung {report.gedung}.</span>
                </div>
              </CardContent>
            </Card>

            {/* Card Bantuan Sekretariat Sarpras FT UNJ & Kontak Cepat */}
            <Card className='border-border/80 shadow-xs bg-muted/10'>
              <CardHeader className='p-4 pb-2.5'>
                <div className='flex items-center gap-2'>
                  <div className='size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                    <Icons.phone className='size-3.5' />
                  </div>
                  <div>
                    <CardTitle className='text-sm font-bold'>Pusat Kendali Subbagian Umum & Sarana Prasarana FT UNJ</CardTitle>
                    <CardDescription className='text-xs'>
                      Butuh penanganan sarpras darurat?
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className='p-4 pt-1 space-y-2.5 text-xs'>
                <div className='rounded-lg border border-border/60 bg-background p-2.5 space-y-1.5'>
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>Hotline Sarpras FT UNJ:</span>
                    <a
                      href='tel:0214894221'
                      className='font-bold text-foreground hover:text-primary transition-colors'
                    >
                      (021) 489-4221
                    </a>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>WhatsApp Siaga:</span>
                    <a
                      href='https://wa.me/628129000865'
                      target='_blank'
                      rel='noreferrer'
                      className='font-bold text-primary hover:underline'
                    >
                      0812-9000-UNJ
                    </a>
                  </div>
                  <div className='text-[11px] text-muted-foreground pt-0.5 border-t border-border/50'>
                    Sekretariat: Gedung Dewi Sartika Lt. 1, Kampus A Rawamangun.
                  </div>
                </div>

                <Button
                  variant='outline'
                  size='sm'
                  render={<Link href='/pelapor/ai-chat' aria-label='Konsultasi AI' />}
                  className='w-full text-xs h-8 border-primary/30 text-primary hover:bg-primary/10'
                >
                  <Icons.sparkles className='mr-1.5 size-3.5' />
                  Tanya AI KALIBRA
                </Button>
              </CardContent>
            </Card>

          </div>
        </div>

      </div>
    </PageContainer>
  );
}
