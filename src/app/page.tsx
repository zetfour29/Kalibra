'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { normalizeReportStatus } from '@/lib/constants/report-status';
import { StatusBadge } from '@/features/role-common/components/status-badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
import { Icons } from '@/components/icons';
import { LandingNavbar } from '@/components/layout/landing-navbar';
import { HeroSection } from '@/components/ui/hero-section-9';
import {
  ScrollProgressBar,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
  ScrollCard,
  ScrollParallax
} from '@/components/ui/scroll-animation';
import { StatCounter } from '@/components/ui/animated-landing';
import { Skiper39 } from '@/components/ui/skiper39';
import { MOCK_LAPORAN, type LaporanItem } from '@/lib/mock/unj-fix';
import { getSystemMetrics } from '@/lib/laporan-stats';
import { APP_NAME, APP_TAGLINE } from '@/lib/brand';

const alurCivitas = [
  {
    nomor: '01',
    peran: 'Civitas Kampus',
    judul: 'Foto & Buat Laporan',
    deskripsi:
      'Temukan sarana perkuliahan yang rusak, unggah foto bukti kendala, dan lengkapi titik ruangan di formulir daring.',
    icon: 'post' as const
  },
  {
    nomor: '02',
    peran: 'Super Admin Sarpras FT UNJ',
    judul: 'Verifikasi & Prioritas',
    deskripsi:
      'Admin Subbagian Umum & Sarana Prasarana FT UNJ memvalidasi keabsahan lokasi, tingkat urgensi, serta menerbitkan surat tugas penanganan.',
    icon: 'badgeCheck' as const
  },
  {
    nomor: '03',
    peran: 'Regu Teknisi',
    judul: 'Perbaikan Lapangan',
    deskripsi:
      'Teknisi spesialis langsung meluncur ke lokasi sarana, melakukan tindakan perbaikan fisik, dan menguji fungsi alat.',
    icon: 'tools' as const
  },
  {
    nomor: '04',
    peran: 'Pelapor',
    judul: 'Konfirmasi & Ulasan',
    deskripsi:
      'Pelapor menerima notifikasi penyelesaian, memeriksa fungsi sarana, dan memberikan ulasan kepuasan hasil kerja.',
    icon: 'checks' as const
  }
];

const alurLangkah = [
  {
    nomorFormatted: '01',
    peran: 'Pelapor',
    icon: 'login' as const,
    judul: 'Masuk ke Sistem',
    deskripsi: 'Pelapor membuka formulir pelaporan menggunakan akun resmi civitas akademika UNJ.'
  },
  {
    nomorFormatted: '02',
    peran: 'Pelapor',
    icon: 'post' as const,
    judul: 'Membuat Laporan Kerusakan',
    deskripsi:
      'Mengisi formulir detail kerusakan fasilitas, lokasi gedung, lantai, ruangan, serta melampirkan foto bukti fisik.'
  },
  {
    nomorFormatted: '03',
    peran: 'Sistem',
    icon: 'forms' as const,
    judul: 'Tiket Tercatat Otomatis',
    deskripsi:
      'Sistem mencatat registrasi tiket dengan nomor unik yang dapat dilacak secara langsung perkembangannya.'
  },
  {
    nomorFormatted: '04',
    peran: 'Super Admin',
    icon: 'badgeCheck' as const,
    judul: 'Verifikasi & Prioritas',
    deskripsi:
      'Admin Sarpras FT UNJ memverifikasi kelengkapan laporan, keabsahan lokasi, dan menetapkan skala urgensi penanganan.'
  },
  {
    nomorFormatted: '05',
    peran: 'Super Admin',
    icon: 'userPen' as const,
    judul: 'Penugasan Teknisi',
    deskripsi:
      'Tiket didisposisikan kepada regu teknisi spesialis bersangkutan sesuai kategori sarana yang memerlukan penanganan.'
  },
  {
    nomorFormatted: '06',
    peran: 'Teknisi',
    icon: 'tools' as const,
    judul: 'Pemeriksaan Lapangan',
    deskripsi:
      'Teknisi membuka rincian penugasan di dashboard dan segera mendatangi lokasi untuk tindakan perbaikan fisik.'
  },
  {
    nomorFormatted: '07',
    peran: 'Teknisi',
    icon: 'checks' as const,
    judul: 'Pembaruan Status Penanganan',
    deskripsi:
      'Setelah sarana berfungsi normal, teknisi memperbarui catatan perbaikan serta mengunggah bukti hasil penanganan.'
  },
  {
    nomorFormatted: '08',
    peran: 'Pelapor',
    icon: 'chat' as const,
    judul: 'Konfirmasi & Umpan Balik',
    deskripsi:
      'Pelapor melihat tiket ditutup dan dapat memberikan ulasan kepuasan terhadap hasil penanganan teknisi Sarpras FT UNJ.'
  }
];

const kampusList = [
  {
    nama: 'Gedung Kuliah Utama FT',
    badge: 'Kampus A Rawamangun',
    lokasi: 'Jl. Rawamangun Muka, Jakarta Timur',
    unit: 'Gedung Dewi Sartika, Gedung Bung Hatta, dan Gedung Ki Hajar Dewantara (Ruang Kuliah & Aula FT UNJ)'
  },
  {
    nama: 'Laboratorium & Bengkel FT',
    badge: 'Kampus A Rawamangun',
    lokasi: 'Kawasan Fakultas Teknik, Kampus A UNJ',
    unit: 'Gedung L (Lab & Bengkel FT), Lab Komputer & Jaringan, Lab Elektronika, dan Workshop Praktikum'
  },
  {
    nama: 'Fasilitas Penunjang Kampus A',
    badge: 'Kampus A Rawamangun',
    lokasi: 'Lingkungan Terpadu Kampus A UNJ',
    unit: 'Gedung L FT UNJ, Lab Komputer & STI, Bengkel Teknik Elektro & Mesin FT, serta Musholla & Area Parkir FT UNJ'
  }
];

const faqList = [
  {
    pertanyaan: 'Bagaimana cara melapor kerusakan fasilitas kampus?',
    jawaban:
      'Masuk ke menu Buat Laporan Kerusakan, tentukan lokasi gedung dan ruangan perkuliahan, pilih kategori fasilitas yang rusak, serta sertakan foto bukti kendala.'
  },
  {
    pertanyaan: 'Berapa lama estimasi waktu penanganan oleh teknisi?',
    jawaban:
      'Validasi laporan dilakukan dalam waktu maksimal 2 jam kerja. Perbaikan teknisi di lokasi diselesaikan rata-rata dalam 1 hingga 2 hari kerja sesuai tingkat urgensi.'
  },
  {
    pertanyaan: 'Apakah status laporan bisa dilacak tanpa login?',
    jawaban:
      'Bisa. Gunakan bilah pencarian tiket di area hero landing page dengan memasukkan nomor ID tiket pelaporan (contoh: LAP-2026-001).'
  },
  {
    pertanyaan: 'Siapa yang menangani perbaikan sarana di lapangan?',
    jawaban:
      'Setiap perbaikan ditangani langsung oleh regu teknisi resmi Subbagian Umum & Sarana Prasarana FT UNJ sesuai bidang spesialisasi (HVAC/AC, Kelistrikan, Audio Visual, Sanitasi, atau Perkayuan/Sipil).'
  },
  {
    pertanyaan: 'Kapan jam operasional layanan sekretariat Sarpras FT UNJ Sarpras?',
    jawaban:
      'Layanan administrasi dan sekretariat Sarpras FT UNJ beroperasi setiap hari kerja Senin sampai Jumat pukul 07.30 - 16.30 WIB di Gedung Dewi Sartika Lantai 1, Kampus A Rawamangun.'
  }
];

export default function HomePage() {
  const initialMetrics = React.useMemo(() => getSystemMetrics(), []);

  // Live metrics synced with PostgreSQL (/api/public/stats) + consistent deterministic stats
  const [liveStats, setLiveStats] = React.useState({
    selesaiCount: initialMetrics.selesaiCount,
    totalLaporan: initialMetrics.totalLaporan,
    selesaiPercentage: initialMetrics.selesaiPercentage,
    slaResponJam: initialMetrics.slaResponJam,
    averageRating: initialMetrics.satisfaction.averageRating,
    totalReviews: initialMetrics.satisfaction.totalReviews,
    activeTeknisiCount: 0,
    activeUsersCount: 0
  });

  React.useEffect(() => {
    let active = true;
    fetch('/api/public/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.status === 'success' && json.data) {
          setLiveStats((prev) => ({
            ...prev,
            selesaiCount: json.data.selesaiCount ?? prev.selesaiCount,
            totalLaporan: json.data.totalLaporan ?? prev.totalLaporan,
            selesaiPercentage: json.data.selesaiPercentage ?? prev.selesaiPercentage,
            slaResponJam: json.data.slaResponJam ?? prev.slaResponJam,
            averageRating: json.data.averageRating ?? prev.averageRating,
            totalReviews: json.data.totalReviews ?? prev.totalReviews,
            activeTeknisiCount: json.data.activeTeknisiCount ?? prev.activeTeknisiCount,
            activeUsersCount: json.data.activeUsersCount ?? prev.activeUsersCount
          }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Quick Ticket Tracker State
  const [ticketQuery, setTicketQuery] = React.useState('');
  const [searchedTicket, setSearchedTicket] = React.useState<LaporanItem | null>(null);
  const [searchError, setSearchError] = React.useState('');
  const [trackerOpen, setTrackerOpen] = React.useState(false);

  const handleSearchTicket = (query: string) => {
    const trimmed = query.trim().toUpperCase();
    if (!trimmed) return;

    const found = MOCK_LAPORAN.find((item) => item.id.toUpperCase() === trimmed);
    if (found) {
      setSearchedTicket(found);
      setSearchError('');
    } else {
      setSearchedTicket(null);
      setSearchError(query.trim());
    }
    setTrackerOpen(true);
  };

  return (
    <div className='min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 relative'>
      {/* Top Framer Motion Scroll Progress Bar (UI UX Pro Max) */}
      <ScrollProgressBar />

      {/* Top Navbar */}
      <LandingNavbar />

      <main className='flex-1'>
        {/* 1. HERO STAGE (Clean Swiss Modernism 2.0) */}
        <HeroSection
          onQuickSearch={handleSearchTicket}
          title={
            <span>
              Sistem Pelaporan &amp; Pemeliharaan <br className='hidden sm:inline' />
              <span className='text-primary'>Fasilitas Kampus UNJ</span>
            </span>
          }
          subtitle='Layanan terpadu civitas akademika Universitas Negeri Jakarta untuk melaporkan kendala sarana prasarana perkuliahan secara cepat, transparan, dan terkoordinasi langsung dengan Subbagian Umum & Sarana Prasarana FT UNJ.'
          actions={[
            {
              text: 'Buat Laporan',
              href: '/login',
              variant: 'default',
              icon: <Icons.add className='mr-1 size-3.5 sm:size-4 stroke-[2.5]' />,
              className:
                'h-9 sm:h-11 px-3 sm:px-5 rounded-full font-semibold text-xs sm:text-sm shrink-0 shadow-xs'
            },
            {
              custom: (
                <button
                  type='button'
                  onClick={() => {
                    const target = document.getElementById('lacak-tiket');
                    target?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className='inline-flex items-center gap-1.5 sm:gap-2.5 py-1 px-1.5 sm:px-2 rounded-full hover:bg-muted/50 transition-colors cursor-pointer shrink-0 group'
                  title='42+ Teknisi Sarpras FT UNJ Siaga Lapangan'
                  aria-label='42+ Teknisi Sarpras FT UNJ Siaga Lapangan'
                >
                  {/* Overlapping Avatar Stack (Matches Reference Image) */}
                  <div className='flex -space-x-1.5 sm:-space-x-2.5 items-center shrink-0'>
                    <div className='relative size-6 sm:size-8 rounded-full ring-2 ring-background overflow-hidden bg-[#e8e1ef] shadow-2xs transition-transform group-hover:-translate-y-0.5'>
                      <Image
                        src='/avatars/avatar-1-clean.png'
                        alt='Teknisi Subbagian Umum & Sarana Prasarana FT UNJ'
                        width={32}
                        height={32}
                        className='size-full object-cover'
                      />
                    </div>
                    <div className='relative size-6 sm:size-8 rounded-full ring-2 ring-background overflow-hidden bg-[#e8e1ef] shadow-2xs transition-transform group-hover:-translate-y-0.5 delay-75'>
                      <Image
                        src='/avatars/avatar-2-clean.png'
                        alt='Teknisi Subbagian Umum & Sarana Prasarana FT UNJ'
                        width={32}
                        height={32}
                        className='size-full object-cover'
                      />
                    </div>
                    <div className='relative size-6 sm:size-8 rounded-full ring-2 ring-background overflow-hidden bg-[#ede1d6] shadow-2xs transition-transform group-hover:-translate-y-0.5 delay-150'>
                      <Image
                        src='/avatars/avatar-3-clean.png'
                        alt='Teknisi Subbagian Umum & Sarana Prasarana FT UNJ'
                        width={32}
                        height={32}
                        className='size-full object-cover'
                      />
                    </div>
                    <div className='relative flex size-6 sm:size-8 items-center justify-center rounded-full bg-zinc-950 text-white dark:bg-zinc-800 dark:text-zinc-100 text-[9px] sm:text-[11px] font-bold ring-2 ring-background shadow-2xs border border-white/10 transition-transform group-hover:-translate-y-0.5 delay-200'>
                      +10
                    </div>
                  </div>

                  {/* Contextual Label for Social Proof */}
                  <div className='flex items-center gap-1 sm:gap-1.5 pr-1'>
                    <span className='size-1.5 sm:size-2 rounded-full bg-primary animate-pulse shrink-0' />
                    <span className='text-[10px] sm:text-xs font-semibold text-foreground group-hover:text-primary transition-colors whitespace-nowrap'>
                      42+ Teknisi
                    </span>
                  </div>
                </button>
              )
            }
          ]}
          images={['/fasilitas/foto-4.png', '/fasilitas/foto-1.jpg', '/fasilitas/foto-2.png']}
        />

        {/* 2. ELEVATED CONTROL STRIP (Live Kinerja & Pelacakan Tiket Cepat) */}
        <section
          id='lacak-tiket'
          className='container mx-auto max-w-6xl px-4 sm:px-6 -mt-4 sm:-mt-6 mb-16 sm:mb-20 relative z-20 scroll-mt-24'
        >
          <ScrollReveal>
            <div className='rounded-3xl border border-border/80 bg-card/85 backdrop-blur-xl p-5 sm:p-7 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 items-center'>
              {/* Left Column: 3 Precision Metric Columns (3-Col Grid on Both Mobile & Desktop, Fits 100% in One View Without Swiping) */}
              <div className='lg:col-span-6 grid grid-cols-3 divide-x divide-border/60 text-center sm:text-left py-1 sm:py-0'>
                {/* Metric 1: Laporan Selesai */}
                <div className='space-y-0.5 sm:space-y-1 px-1.5 sm:px-0 sm:pr-4'>
                  <span className='text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-muted-foreground block truncate'>
                    <span className='sm:hidden'>Selesai</span>
                    <span className='hidden sm:inline'>Laporan Selesai</span>
                  </span>
                  <div>
                    <StatCounter
                      target={liveStats.selesaiCount}
                      duration={1400}
                      className='text-base sm:text-2xl md:text-3xl font-extrabold tracking-tight text-foreground block'
                    />
                    <p className='text-[10px] sm:text-xs text-muted-foreground truncate'>
                      <span className='sm:hidden'>{liveStats.selesaiPercentage}% Beres</span>
                      <span className='hidden sm:inline'>
                        {liveStats.selesaiPercentage}% dari {liveStats.totalLaporan} laporan
                      </span>
                    </p>
                  </div>
                </div>

                {/* Metric 2: Respon Awal SLA */}
                <div className='space-y-0.5 sm:space-y-1 px-1.5 sm:px-4'>
                  <span className='text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-muted-foreground block truncate'>
                    <span className='sm:hidden'>Respon</span>
                    <span className='hidden sm:inline'>Respon Awal</span>
                  </span>
                  <div>
                    <div className='flex items-baseline justify-center sm:justify-start gap-0.5 text-base sm:text-2xl md:text-3xl font-extrabold tracking-tight text-foreground'>
                      <span className='text-xs font-semibold text-muted-foreground/70'>&le;</span>
                      <StatCounter
                        target={liveStats.slaResponJam}
                        suffix=' Jam'
                        duration={1200}
                        className='inline-block'
                      />
                    </div>
                    <p className='text-[10px] sm:text-xs text-muted-foreground truncate'>
                      <span className='sm:hidden'>Siaga Sarpras FT UNJ</span>
                      <span className='hidden sm:inline'>Standar siaga Sarpras FT UNJ</span>
                    </p>
                  </div>
                </div>

                {/* Metric 3: Rating Kepuasan */}
                <div className='space-y-0.5 sm:space-y-1 px-1.5 sm:px-0 sm:pl-4'>
                  <span className='text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-muted-foreground block truncate'>
                    <span className='sm:hidden'>Kepuasan</span>
                    <span className='hidden sm:inline'>Kepuasan Civitas</span>
                  </span>
                  <div>
                    <StatCounter
                      target={liveStats.averageRating}
                      decimals={1}
                      suffix=' / 5.0'
                      duration={1500}
                      className='text-base sm:text-2xl md:text-3xl font-extrabold tracking-tight text-foreground block'
                    />
                    <p className='text-[10px] sm:text-xs text-muted-foreground truncate'>
                      <span className='sm:hidden'>{liveStats.totalReviews} Ulasan</span>
                      <span className='hidden sm:inline'>Dari {liveStats.totalReviews} ulasan</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Inline Ticket Search Bar & Test Chips */}
              <div className='lg:col-span-6 space-y-2 border-t lg:border-t-0 lg:border-l border-border/60 pt-4 lg:pt-0 lg:pl-6 text-left'>
                <div className='flex items-center justify-between text-xs'>
                  <span className='font-semibold text-foreground flex items-center gap-1.5'>
                    <Icons.search className='size-3.5 text-primary' />
                    Lacak Status Tiket Penanganan
                  </span>
                  <span className='text-[10px] text-muted-foreground hidden sm:inline'>
                    Real-time Sarpras FT UNJ Tracker
                  </span>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSearchTicket(ticketQuery);
                  }}
                  className='group relative flex items-center rounded-full border border-primary/35 bg-background/90 p-1 shadow-2xs transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 hover:border-primary/60'
                >
                  <div className='flex items-center pl-3.5 pr-2 text-muted-foreground'>
                    <Icons.search className='size-4 text-muted-foreground group-focus-within:text-primary transition-colors' />
                  </div>
                  <input
                    type='text'
                    value={ticketQuery}
                    onChange={(e) => setTicketQuery(e.target.value)}
                    placeholder='Contoh: LAP-2026-001'
                    className='w-full bg-transparent py-2 text-xs sm:text-sm text-foreground outline-none placeholder:text-muted-foreground font-medium'
                    aria-label='Lacak status tiket pelaporan sarana'
                  />
                  <Button
                    type='submit'
                    size='sm'
                    className='rounded-full px-4 sm:px-5 py-2 font-semibold text-xs sm:text-sm shrink-0 shadow-xs bg-primary text-primary-foreground hover:bg-primary/90 transition-all cursor-pointer'
                  >
                    Cek Status
                  </Button>
                </form>

                {/* Quick Test Chips */}
                <div className='flex items-center gap-1.5 flex-wrap text-xs text-muted-foreground pl-1'>
                  <span className='text-[11px] font-medium text-muted-foreground'>
                    Uji coba tiket:
                  </span>
                  {['LAP-2026-001', 'LAP-2026-002', 'LAP-2026-003'].map((id) => (
                    <button
                      key={id}
                      type='button'
                      onClick={() => {
                        setTicketQuery(id);
                        handleSearchTicket(id);
                      }}
                      className='px-2.5 py-0.5 rounded-full bg-muted/60 hover:bg-primary/10 hover:text-primary transition-colors font-mono text-[11px] font-medium border border-border/60 hover:border-primary/40 cursor-pointer'
                    >
                      {id}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* TICKET TRACKER DIALOG MODAL */}
        <Dialog open={trackerOpen} onOpenChange={setTrackerOpen}>
          <DialogContent className='sm:max-w-xl max-h-[90vh] overflow-y-auto p-5 sm:p-6 rounded-[28px] border-border/80'>
            <div className='space-y-4 text-left'>
              <DialogHeader className='space-y-1.5 border-b pb-3.5'>
                <DialogTitle className='text-base sm:text-lg font-bold text-foreground'>
                  Lacak Status Tiket Pemeliharaan
                </DialogTitle>
                <DialogDescription className='text-xs text-muted-foreground'>
                  Masukkan nomor ID tiket laporan untuk memantau status perbaikan oleh teknisi Sarpras FT UNJ
                  UNJ.
                </DialogDescription>
              </DialogHeader>

              {/* Search Form inside Modal */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearchTicket(ticketQuery);
                }}
                className='flex items-center gap-2'
              >
                <div className='relative flex-1'>
                  <Icons.search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
                  <input
                    type='text'
                    value={ticketQuery}
                    onChange={(e) => setTicketQuery(e.target.value)}
                    placeholder='Contoh: LAP-2026-001'
                    className='w-full h-10 pl-9 pr-3 rounded-full border border-input bg-transparent text-sm outline-none placeholder:text-muted-foreground focus:border-primary'
                    aria-label='Nomor ID Tiket Pelaporan'
                  />
                </div>
                <Button type='submit' size='sm' className='h-10 px-5 rounded-full font-medium'>
                  Cari Tiket
                </Button>
              </form>

              {/* Quick Sample Chips */}
              <div className='flex items-center gap-1.5 flex-wrap text-xs text-muted-foreground'>
                <span className='text-[11px] font-medium'>Tiket contoh:</span>
                {['LAP-2026-001', 'LAP-2026-002', 'LAP-2026-003'].map((id) => (
                  <button
                    key={id}
                    type='button'
                    onClick={() => {
                      setTicketQuery(id);
                      handleSearchTicket(id);
                    }}
                    className='px-2.5 py-0.5 rounded-full bg-muted/60 hover:bg-primary/10 hover:text-primary transition-colors font-mono text-[11px] cursor-pointer'
                  >
                    {id}
                  </button>
                ))}
              </div>

              {/* Ticket Details View */}
              {searchedTicket && (
                <div className='pt-2 space-y-4'>
                  <Separator />
                  <div className='space-y-1.5'>
                    <div className='flex items-center justify-between gap-2 flex-wrap'>
                      <span className='font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-muted text-foreground'>
                        {searchedTicket.id}
                      </span>
                      <div className='flex items-center gap-2'>
                        <StatusBadge status={searchedTicket.status} />
                        {searchedTicket.prioritas && (
                          <Badge
                            variant='outline'
                            className={cn(
                              'text-[11px] font-normal rounded-full',
                              (searchedTicket.prioritas === 'Tinggi' ||
                                searchedTicket.prioritas === 'Darurat') &&
                                'bg-destructive/10 text-destructive border-destructive/20'
                            )}
                          >
                            Prioritas {searchedTicket.prioritas}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <h4 className='text-sm sm:text-base font-bold text-foreground pt-1'>
                      {searchedTicket.judul}
                    </h4>
                    <p className='text-xs text-muted-foreground flex items-center gap-1.5'>
                      <Icons.mapPin className='size-3.5 shrink-0 text-muted-foreground' />
                      <span>{searchedTicket.lokasi}</span>
                    </p>
                  </div>

                  {/* Progress Stepper */}
                  <div className='rounded-2xl border bg-muted/30 p-4 space-y-2.5'>
                    <span className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block'>
                      Progres Penanganan Sarpras FT UNJ
                    </span>
                    <div className='grid grid-cols-4 gap-2 text-center'>
                      {[
                        { label: 'Terkirim', active: true, done: true },
                        { label: 'Terverifikasi', active: true, done: true },
                        {
                          label: 'Dikerjakan',
                          active:
                            normalizeReportStatus(searchedTicket.status) === 'DITUGASKAN' ||
                            normalizeReportStatus(searchedTicket.status) === 'DALAM_PERBAIKAN' ||
                            normalizeReportStatus(searchedTicket.status) === 'MENUNGGU_PERSETUJUAN' ||
                            normalizeReportStatus(searchedTicket.status) === 'SELESAI',
                          done:
                            normalizeReportStatus(searchedTicket.status) === 'MENUNGGU_PERSETUJUAN' ||
                            normalizeReportStatus(searchedTicket.status) === 'SELESAI'
                        },
                        {
                          label: 'Selesai',
                          active: normalizeReportStatus(searchedTicket.status) === 'SELESAI',
                          done: normalizeReportStatus(searchedTicket.status) === 'SELESAI'
                        }
                      ].map((step, idx) => (
                        <div key={idx} className='flex flex-col items-center gap-1'>
                          <div
                            className={cn(
                              'size-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors',
                              step.done
                                ? 'bg-primary text-primary-foreground'
                                : step.active
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-muted text-muted-foreground'
                            )}
                          >
                            {step.done ? <Icons.check className='size-3.5' /> : idx + 1}
                          </div>
                          <span className='text-[10px] sm:text-[11px] font-medium text-foreground leading-tight'>
                            {step.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Key Information */}
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs'>
                    <div className='p-3 rounded-xl border bg-card space-y-0.5'>
                      <span className='text-[11px] text-muted-foreground'>Kategori Sarana</span>
                      <p className='font-semibold text-foreground'>{searchedTicket.kategori}</p>
                    </div>
                    <div className='p-3 rounded-xl border bg-card space-y-0.5'>
                      <span className='text-[11px] text-muted-foreground'>Tanggal Dilaporkan</span>
                      <p className='font-semibold text-foreground'>{searchedTicket.tanggal}</p>
                    </div>
                    <div className='p-3 rounded-xl border bg-card space-y-0.5'>
                      <span className='text-[11px] text-muted-foreground'>Teknisi Bertugas</span>
                      <p className='font-semibold text-foreground'>
                        {searchedTicket.teknisiNama || 'Regu Teknisi Sarpras FT UNJ'}
                      </p>
                    </div>
                    <div className='p-3 rounded-xl border bg-card space-y-0.5'>
                      <span className='text-[11px] text-muted-foreground'>Pelapor</span>
                      <p className='font-semibold text-foreground'>{searchedTicket.pelaporNama}</p>
                    </div>
                  </div>

                  {searchedTicket.catatanTeknisi && (
                    <div className='p-3 rounded-xl border border-primary/30 bg-primary/5 space-y-1 text-xs'>
                      <span className='text-[11px] text-primary font-semibold flex items-center gap-1.5'>
                        <Icons.tools className='size-3.5' />
                        Catatan Terkini Teknisi:
                      </span>
                      <p className='text-foreground leading-relaxed'>
                        {searchedTicket.catatanTeknisi}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {searchError && (
                <div className='p-3 rounded-xl border border-destructive/30 bg-destructive/5 text-xs space-y-1'>
                  <span className='font-semibold text-destructive flex items-center gap-1.5'>
                    <Icons.warning className='size-3.5' />
                    Tiket Tidak Ditemukan
                  </span>
                  <p className='text-muted-foreground'>
                    Nomor tiket &quot;{searchError}&quot; belum terdaftar. Pastikan format sesuai
                    (contoh: LAP-2026-001).
                  </p>
                </div>
              )}

              <DialogFooter className='gap-2 sm:gap-0 pt-2 border-t'>
                <DialogClose
                  render={<Button variant='outline' size='sm' className='rounded-full' />}
                >
                  Tutup
                </DialogClose>
                <Button
                  render={<Link href='/login' aria-label='Masuk ke Akun Civitas' />}
                  size='sm'
                  className='rounded-full font-medium'
                >
                  <span>Masuk ke Akun Civitas</span>
                  <Icons.arrowRight className='ml-1.5 size-3.5' />
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>

        {/* 3. ALUR PENANGANAN SARPRAS (SOP Layanan Subbagian Umum & Sarana Prasarana FT UNJ) */}
        <section
          id='alur'
          className='relative overflow-hidden border-t bg-muted/20 py-16 md:py-24 scroll-mt-20'
        >
          {/* Subtle Ambient Parallax Glows */}
          <ScrollParallax
            speed={35}
            className='pointer-events-none absolute inset-0 overflow-hidden'
          >
            <div className='absolute -left-40 top-1/4 size-80 rounded-full bg-primary/5 blur-3xl' />
            <div className='absolute -right-40 bottom-10 size-80 rounded-full bg-primary/5 blur-3xl' />
          </ScrollParallax>

          <div className='container mx-auto max-w-6xl px-4 sm:px-6 space-y-10 relative z-10'>
            {/* Header Section */}
            <ScrollReveal direction='up' distance={20} className='text-left space-y-2 max-w-2xl'>
              <div className='text-xs font-semibold text-primary uppercase tracking-wider'>
                SOP Layanan Subbagian Umum & Sarana Prasarana FT UNJ
              </div>
              <h2 className='text-2xl sm:text-3xl font-bold tracking-tight text-foreground'>
                Alur Penanganan Laporan Fasilitas
              </h2>
              <p className='text-muted-foreground text-sm sm:text-base leading-relaxed'>
                Empat tahapan terstruktur dari pelaporan awal civitas hingga sarana diuji dan
                berfungsi normal kembali.
              </p>
            </ScrollReveal>

            {/* 4-Step Civitas Workflow Cards (Scroll Cascading Stagger) */}
            <ScrollStagger
              stagger={0.08}
              delay={0.05}
              className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6'
            >
              {alurCivitas.map((step) => {
                const IconComponent = Icons[step.icon];
                return (
                  <ScrollStaggerItem key={step.nomor} className='h-full'>
                    <ScrollCard className='h-full'>
                      <div className='rounded-[28px] border border-border/80 bg-card p-6 text-left h-full flex flex-col justify-between hover:border-primary/50 transition-all hover:shadow-xs group relative'>
                        <div className='space-y-4'>
                          <div className='flex items-center justify-between'>
                            <div className='size-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform'>
                              <IconComponent className='size-5' />
                            </div>
                            <span className='font-mono font-bold text-sm text-foreground/80 px-2.5 py-0.5 rounded-full bg-muted/70 border border-border/60'>
                              {step.nomor}
                            </span>
                          </div>
                          <div className='space-y-1.5'>
                            <span className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block'>
                              {step.peran}
                            </span>
                            <h3 className='font-bold text-base text-foreground leading-snug group-hover:text-primary transition-colors'>
                              {step.judul}
                            </h3>
                          </div>
                          <p className='text-xs sm:text-sm text-muted-foreground leading-relaxed'>
                            {step.deskripsi}
                          </p>
                        </div>
                      </div>
                    </ScrollCard>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>

            {/* Expandable SOP Detail: 8 Langkah Penanganan Internal Sarpras FT UNJ */}
            <ScrollReveal delay={0.15} distance={18}>
              <Accordion className='w-full'>
                <AccordionItem
                  value='sop-detail'
                  className='border border-border/80 rounded-[28px] bg-card px-5 sm:px-7 shadow-2xs'
                >
                  <AccordionTrigger className='text-sm sm:text-base font-semibold text-foreground py-5 hover:no-underline'>
                    <div className='flex items-center gap-3 text-left'>
                      <div className='size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                        <Icons.forms className='size-4' />
                      </div>
                      <span>Lihat SOP Rinci 8 Langkah Penanganan Internal Subbagian Umum & Sarana Prasarana FT UNJ</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className='pb-6 pt-2 space-y-6'>
                    <p className='text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-3xl'>
                      Subbagian Umum & Sarana Prasarana FT UNJ menerapkan standard operating procedure 8
                      tahapan terpadu lintas-peran demi menjamin transparansi, ketepatan penugasan
                      teknisi, dan akuntabilitas pemeliharaan sarana kampus.
                    </p>

                    {/* Timeline 8 Langkah */}
                    <ScrollStagger
                      stagger={0.04}
                      className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2'
                    >
                      {alurLangkah.map((item) => {
                        const IconComponent = Icons[item.icon];
                        return (
                          <ScrollStaggerItem key={item.nomorFormatted} className='h-full'>
                            <div className='p-4 rounded-2xl border border-border/60 bg-muted/20 space-y-2 text-left h-full transition-colors hover:border-primary/40 hover:bg-muted/30'>
                              <div className='flex items-center justify-between'>
                                <div className='size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                                  <IconComponent className='size-3.5' />
                                </div>
                                <span className='font-mono text-xs font-bold text-muted-foreground'>
                                  #{item.nomorFormatted}
                                </span>
                              </div>
                              <span className='text-[10px] uppercase font-bold tracking-wider text-primary block'>
                                {item.peran}
                              </span>
                              <h4 className='font-semibold text-sm text-foreground leading-snug'>
                                {item.judul}
                              </h4>
                              <p className='text-xs text-muted-foreground leading-relaxed'>
                                {item.deskripsi}
                              </p>
                            </div>
                          </ScrollStaggerItem>
                        );
                      })}
                    </ScrollStagger>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </ScrollReveal>
          </div>
        </section>

        {/* 4. CAKUPAN KAMPUS (Enterprise Campus Bento) */}
        <section id='kampus' className='border-t bg-muted/30 py-16 md:py-24 scroll-mt-20'>
          <div className='container mx-auto max-w-6xl px-4 sm:px-6 space-y-10'>
            <ScrollReveal direction='up' distance={20} className='text-left space-y-2 max-w-2xl'>
              <div className='text-xs font-semibold text-primary uppercase tracking-wider'>
                Distribusi Layanan Terpadu
              </div>
              <h2 className='text-2xl sm:text-3xl font-bold tracking-tight text-foreground'>
                Wilayah Operasional Kampus A &amp; FT UNJ
              </h2>
              <p className='text-muted-foreground text-sm sm:text-base leading-relaxed'>
                Regu teknisi Sarpras FT UNJ disiagakan terpusat di lingkungan Kampus A Rawamangun dan Fakultas
                Teknik UNJ untuk menjamin respon cepat di setiap ruang kuliah, laboratorium, dan
                bengkel praktikum.
              </p>
            </ScrollReveal>

            {/* 3 Campus Bento Cards with Stagger & Micro-interaction Lift */}
            <ScrollStagger stagger={0.1} className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              {kampusList.map((kampus) => (
                <ScrollStaggerItem key={kampus.nama} className='h-full'>
                  <ScrollCard className='h-full'>
                    <div className='rounded-[28px] border border-border/80 bg-card p-6 sm:p-7 text-left h-full flex flex-col justify-between space-y-6 hover:border-primary/50 transition-all hover:shadow-xs group'>
                      <div className='space-y-4'>
                        <div className='flex items-center justify-between'>
                          <div className='size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform'>
                            <Icons.building className='size-5' />
                          </div>
                          <span className='text-[11px] font-semibold uppercase tracking-wider text-primary'>
                            {kampus.badge}
                          </span>
                        </div>
                        <div className='space-y-1.5'>
                          <h3 className='font-bold text-lg text-foreground tracking-tight group-hover:text-primary transition-colors'>
                            {kampus.nama}
                          </h3>
                          <p className='text-xs text-muted-foreground flex items-start gap-1.5'>
                            <Icons.mapPin className='size-3.5 shrink-0 mt-0.5 text-muted-foreground' />
                            <span>{kampus.lokasi}</span>
                          </p>
                        </div>
                      </div>

                      <div className='pt-4 border-t border-border/60 text-xs space-y-1'>
                        <span className='text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block'>
                          Fasilitas &amp; Fakultas Tercakup:
                        </span>
                        <p className='text-foreground/90 leading-relaxed font-medium'>
                          {kampus.unit}
                        </p>
                      </div>
                    </div>
                  </ScrollCard>
                </ScrollStaggerItem>
              ))}
            </ScrollStagger>
          </div>
        </section>

        {/* 5. FAQ & KONTAK PUSAT Sarpras FT UNJ */}
        <section id='kontak' className='border-t bg-background py-16 md:py-24 scroll-mt-20'>
          <div className='container mx-auto max-w-6xl px-4 sm:px-6 space-y-12'>
            <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start'>
              {/* Left Column: FAQ Accordion */}
              <div className='lg:col-span-7 space-y-6 text-left'>
                <ScrollReveal direction='up' distance={20} className='space-y-2'>
                  <div className='text-xs font-semibold text-primary uppercase tracking-wider'>
                    Tanya Jawab Civitas
                  </div>
                  <h2 className='text-2xl sm:text-3xl font-bold tracking-tight text-foreground'>
                    Pertanyaan Seputar Layanan Sarpras
                  </h2>
                  <p className='text-muted-foreground text-sm sm:text-base leading-relaxed'>
                    Jawaban atas hal-hal yang sering ditanyakan civitas akademika terkait tata cara
                    pelaporan dan SOP teknisi Sarpras FT UNJ.
                  </p>
                </ScrollReveal>

                <ScrollStagger stagger={0.06} className='w-full'>
                  <Accordion className='w-full space-y-3'>
                    {faqList.map((faq, index) => (
                      <ScrollStaggerItem key={index}>
                        <AccordionItem
                          value={`faq-${index}`}
                          className='border border-border/80 rounded-2xl bg-card px-5 shadow-2xs hover:border-primary/40 transition-colors'
                        >
                          <AccordionTrigger className='text-left font-semibold text-sm sm:text-base py-4 hover:no-underline'>
                            {faq.pertanyaan}
                          </AccordionTrigger>
                          <AccordionContent className='text-muted-foreground text-xs sm:text-sm leading-relaxed pb-4 pt-1'>
                            {faq.jawaban}
                          </AccordionContent>
                        </AccordionItem>
                      </ScrollStaggerItem>
                    ))}
                  </Accordion>
                </ScrollStagger>
              </div>

              {/* Right Column: Hotline & Contact Cards */}
              <div className='lg:col-span-5 space-y-5 text-left'>
                <ScrollReveal direction='up' distance={20} delay={0.1} className='space-y-2'>
                  <div className='text-xs font-semibold text-primary uppercase tracking-wider'>
                    Pusat Bantuan Resmi
                  </div>
                  <h3 className='text-xl sm:text-2xl font-bold tracking-tight text-foreground'>
                    Kontak Subbagian Umum & Sarana Prasarana FT UNJ
                  </h3>
                  <p className='text-muted-foreground text-xs sm:text-sm leading-relaxed'>
                    Hubungi tim sekretariat Sarpras FT UNJ jika membutuhkan klarifikasi kendala sarana
                    prasarana yang bersifat darurat.
                  </p>
                </ScrollReveal>

                {/* Contact Cards with Stagger & Smooth Hover Lift */}
                <ScrollStagger stagger={0.08} delay={0.15} className='space-y-3'>
                  <ScrollStaggerItem>
                    <ScrollCard>
                      <div className='rounded-2xl border border-border/80 bg-card p-4 flex items-center justify-between gap-3 shadow-2xs hover:border-primary/40 transition-colors'>
                        <div className='flex items-center gap-3'>
                          <div className='size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                            <Icons.phone className='size-4' />
                          </div>
                          <div>
                            <span className='text-[11px] text-muted-foreground block font-medium'>
                              Telepon Hotline Sarpras FT UNJ
                            </span>
                            <span className='font-bold text-sm text-foreground'>
                              (021) 489-4221
                            </span>
                          </div>
                        </div>
                        <span className='text-[11px] font-medium text-muted-foreground'>
                          Siaga 24 Jam
                        </span>
                      </div>
                    </ScrollCard>
                  </ScrollStaggerItem>

                  <ScrollStaggerItem>
                    <ScrollCard>
                      <div className='rounded-2xl border border-border/80 bg-card p-4 flex items-center justify-between gap-3 shadow-2xs hover:border-primary/40 transition-colors'>
                        <div className='flex items-center gap-3'>
                          <div className='size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                            <Icons.chat className='size-4' />
                          </div>
                          <div>
                            <span className='text-[11px] text-muted-foreground block font-medium'>
                              WhatsApp Layanan Sarpras FT UNJ
                            </span>
                            <span className='font-bold text-sm text-foreground'>0812-9000-UNJ</span>
                          </div>
                        </div>
                        <span className='text-[11px] font-medium text-muted-foreground'>
                          Respon Cepat
                        </span>
                      </div>
                    </ScrollCard>
                  </ScrollStaggerItem>

                  <ScrollStaggerItem>
                    <ScrollCard>
                      <div className='rounded-2xl border border-border/80 bg-card p-4 space-y-2 shadow-2xs hover:border-primary/40 transition-colors'>
                        <div className='flex items-center gap-3'>
                          <div className='size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0'>
                            <Icons.building className='size-4' />
                          </div>
                          <div>
                            <span className='text-[11px] text-muted-foreground block font-medium'>
                              Sekretariat Sarpras FT UNJ Sarpras
                            </span>
                            <span className='font-semibold text-xs sm:text-sm text-foreground'>
                              Gedung Dewi Sartika Lantai 1, Kampus A Rawamangun
                            </span>
                          </div>
                        </div>
                        <p className='text-xs text-muted-foreground pl-13'>
                          Jam Operasional: Senin sampai Jumat, 07.30 - 16.30 WIB
                        </p>
                      </div>
                    </ScrollCard>
                  </ScrollStaggerItem>
                </ScrollStagger>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ENTERPRISE FOOTER (High-End Shadcnblocks Style with Seamless Grounding Canvas) */}
      <footer className='border-t border-border/80 bg-background dark:bg-black text-foreground transition-colors overflow-hidden'>
        <ScrollReveal distance={20} duration={0.65}>
          <div className='container mx-auto max-w-6xl px-4 sm:px-6 pt-12 sm:pt-16 lg:pt-20 pb-6 sm:pb-8'>
            <div className='grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8'>
              {/* Brand & Socials Column */}
              <div className='space-y-4 lg:col-span-5 text-left'>
                <div className='flex items-center gap-2.5'>
                  <Icons.logo className='size-7 shrink-0' />
                  <span className='font-bold text-lg tracking-tight text-foreground leading-none'>
                    {APP_NAME}
                  </span>
                </div>
                <p className='text-sm text-muted-foreground max-w-sm leading-relaxed'>
                  Sistem pelaporan dan pemeliharaan fasilitas terpadu di lingkungan Universitas
                  Negeri Jakarta di bawah koordinasi Subbagian Umum & Sarana Prasarana FT UNJ.
                </p>
                {/* Social Media Links */}
                <div className='flex items-center gap-2 pt-2 text-muted-foreground'>
                  <a
                    href='https://www.instagram.com/unj_official/'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label='Instagram Resmi UNJ'
                    className='flex size-8 items-center justify-center rounded-full border border-border/60 hover:border-primary/50 hover:text-primary hover:bg-muted/40 transition-colors'
                  >
                    <Icons.instagram className='size-4' />
                  </a>
                  <a
                    href='https://www.facebook.com/kampusUNJ'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label='Facebook Resmi UNJ'
                    className='flex size-8 items-center justify-center rounded-full border border-border/60 hover:border-primary/50 hover:text-primary hover:bg-muted/40 transition-colors'
                  >
                    <Icons.facebook className='size-4' />
                  </a>
                  <a
                    href='https://x.com/UNJ_Official'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label='Twitter / X Resmi UNJ'
                    className='flex size-8 items-center justify-center rounded-full border border-border/60 hover:border-primary/50 hover:text-primary hover:bg-muted/40 transition-colors'
                  >
                    <Icons.twitter className='size-4' />
                  </a>
                  <a
                    href='https://www.linkedin.com/school/state-university-of-jakarta/'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label='LinkedIn Resmi UNJ'
                    className='flex size-8 items-center justify-center rounded-full border border-border/60 hover:border-primary/50 hover:text-primary hover:bg-muted/40 transition-colors'
                  >
                    <Icons.linkedin className='size-4' />
                  </a>
                  <a
                    href='https://unj.ac.id/'
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label='Website Resmi UNJ'
                    className='flex size-8 items-center justify-center rounded-full border border-border/60 hover:border-primary/50 hover:text-primary hover:bg-muted/40 transition-colors'
                  >
                    <Icons.globe className='size-4' />
                  </a>
                </div>
              </div>

              {/* Navigation Columns (3 link groups) */}
              <div className='grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 text-left text-sm'>
                {/* Col 1: Layanan Sarpras */}
                <div className='space-y-3'>
                  <h4 className='font-semibold text-foreground text-sm tracking-tight'>
                    Layanan Sarpras
                  </h4>
                  <ul className='space-y-2.5 text-xs sm:text-sm text-muted-foreground'>
                    <li>
                      <button
                        type='button'
                        onClick={() => setTrackerOpen(true)}
                        className='hover:text-foreground transition-colors cursor-pointer text-left'
                      >
                        Lacak Status Tiket
                      </button>
                    </li>
                    <li>
                      <Link href='/login' className='hover:text-foreground transition-colors'>
                        Buat Laporan Baru
                      </Link>
                    </li>
                    <li>
                      <a href='#alur' className='hover:text-foreground transition-colors'>
                        Alur SOP Penanganan
                      </a>
                    </li>
                    <li>
                      <Link href='/login' className='hover:text-foreground transition-colors'>
                        Portal Petugas Sarpras FT UNJ
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Col 2: Wilayah Kampus */}
                <div className='space-y-3'>
                  <h4 className='font-semibold text-foreground text-sm tracking-tight'>
                    Wilayah Kampus A FT UNJ
                  </h4>
                  <ul className='space-y-2.5 text-xs sm:text-sm text-muted-foreground'>
                    <li>
                      <a href='#kampus' className='hover:text-foreground transition-colors'>
                        Kampus A Rawamangun
                      </a>
                    </li>
                    <li>
                      <a href='#kampus' className='hover:text-foreground transition-colors'>
                        Gedung Dewi Sartika (FT)
                      </a>
                    </li>
                    <li>
                      <a href='#kampus' className='hover:text-foreground transition-colors'>
                        Gedung L (Lab &amp; Bengkel FT)
                      </a>
                    </li>
                    <li>
                      <a href='#kampus' className='hover:text-foreground transition-colors'>
                        Gedung Rektorat UNJ
                      </a>
                    </li>
                  </ul>
                </div>

                {/* Col 3: Pusat Bantuan */}
                <div className='space-y-3 col-span-2 sm:col-span-1'>
                  <h4 className='font-semibold text-foreground text-sm tracking-tight'>
                    Pusat Bantuan
                  </h4>
                  <ul className='space-y-2.5 text-xs sm:text-sm text-muted-foreground'>
                    <li>
                      <a href='#kontak' className='hover:text-foreground transition-colors'>
                        Tanya Jawab (FAQ)
                      </a>
                    </li>
                    <li>
                      <a href='tel:0214894221' className='hover:text-foreground transition-colors'>
                        Hotline: (021) 489-4221
                      </a>
                    </li>
                    <li>
                      <a
                        href='https://wa.me/628129000865'
                        target='_blank'
                        rel='noreferrer'
                        className='hover:text-foreground transition-colors'
                      >
                        WhatsApp Siaga Sarpras FT UNJ
                      </a>
                    </li>
                    <li>
                      <a href='#kontak' className='hover:text-foreground transition-colors'>
                        Gd. Dewi Sartika Lt. 1
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Bottom Bar: Copyright & Legal */}
            <div className='mt-12 sm:mt-16 pt-8 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground text-center sm:text-left'>
              <div>
                &copy; 2026 {APP_NAME} &bull; {APP_TAGLINE}. All rights reserved.
              </div>
              <div className='flex items-center gap-6'>
                <button
                  type='button'
                  onClick={() =>
                    alert(
                      `Syarat dan Ketentuan: Layanan ${APP_NAME} diperuntukkan bagi seluruh civitas akademika Universitas Negeri Jakarta untuk keperluan pemeliharaan sarana prasarana.`
                    )
                  }
                  className='hover:text-foreground transition-colors cursor-pointer'
                >
                  Terms and Conditions
                </button>
                <button
                  type='button'
                  onClick={() =>
                    alert(
                      'Kebijakan Privasi: Data pelaporan dan informasi civitas terjamin kerahasiaannya dan hanya dipergunakan untuk keperluan operasional teknisi Sarpras FT UNJ.'
                    )
                  }
                  className='hover:text-foreground transition-colors cursor-pointer'
                >
                  Privacy Policy
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* ABSOLUTE BOTTOM: Seamless Crowd Canvas (No Header, Direct Clean Grounding) */}
        <Skiper39 />
      </footer>
    </div>
  );
}
