'use client';

import * as React from 'react';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Icons } from '@/components/icons';
import { LaporanItem } from '@/lib/mock/unj-fix';
import { canSubmitFeedback } from '@/lib/constants/report-status';
import { fetchLaporanList } from '@/lib/laporan-client';
import { createFeedbackApi, fetchFeedbackList } from '@/lib/feedback-client';
import PeekRating from '@/components/ui/PeekRating';
import { toast } from 'sonner';

interface FeedbackItem {
  id: string;
  reportId?: string;
  reportJudul: string;
  kategori: string;
  lokasi: string;
  teknisiNama: string;
  rating: number;
  komentar: string;
  tanggal: string;
  tags?: string[];
}

const QUICK_ASPECTS = [
  'Respon Cepat',
  'Penanganan Rapi',
  'Teknisi Ramah & Sopan',
  'Fasilitas Berfungsi Normal',
  'Tuntas Tepat Waktu',
  'Ruangan Bersih Kembali'
];

export default function PelaporFeedbackPage() {
  const [reports, setReports] = React.useState<LaporanItem[]>([]);
  const [feedbacks, setFeedbacks] = React.useState<FeedbackItem[]>([]);

  const completedReports = React.useMemo(
    () => reports.filter((r) => canSubmitFeedback(r.status)),
    [reports]
  );

  const [activeTab, setActiveTab] = React.useState<string>('form');
  const [selectedReportId, setSelectedReportId] = React.useState<string>('GENERAL');
  const [rating, setRating] = React.useState<number>(5);
  const [komentar, setKomentar] = React.useState<string>('');
  const [selectedTags, setSelectedTags] = React.useState<string[]>(['Respon Cepat', 'Fasilitas Berfungsi Normal']);
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);

  React.useEffect(() => {
    Promise.all([
      fetchLaporanList({ mine: true }).catch(() => []),
      fetchFeedbackList({ mine: true }).catch(() => [])
    ])
      .then(([loadedReports, loadedFeedbacks]) => {
        setReports(loadedReports);
        const done = loadedReports.filter((r) => canSubmitFeedback(r.status));
        if (done.length > 0) {
          setSelectedReportId(done[0].id);
        }
        const mappedFeedbacks: FeedbackItem[] = loadedFeedbacks.map((fb) => ({
          id: fb.id,
          reportId:
            fb.reportId === 'KALIBRA-UMUM' || fb.reportId === 'TEKNISI-UMUM'
              ? undefined
              : fb.reportId,
          reportJudul: fb.judul,
          kategori: fb.kategori,
          lokasi: fb.lokasi,
          teknisiNama: fb.teknisiNama,
          rating: fb.rating,
          komentar: fb.komentar,
          tanggal: fb.tanggal,
          tags: fb.tags.length > 0 ? fb.tags : ['Penanganan Rapi']
        }));
        setFeedbacks(mappedFeedbacks);
      })
      .catch(() => {});
  }, []);

  const selectedReport = React.useMemo(
    () => completedReports.find((r) => r.id === selectedReportId),
    [completedReports, selectedReportId]
  );

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSelectReport = (repId: string) => {
    setSelectedReportId(repId);
    const existing = feedbacks.find((f) => f.reportId === repId);
    if (existing) {
      setRating(existing.rating);
      setKomentar(existing.komentar);
      setSelectedTags(existing.tags || []);
    } else {
      setRating(5);
      setKomentar('');
      setSelectedTags(['Respon Cepat', 'Fasilitas Berfungsi Normal']);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!komentar.trim()) {
      toast.error('Mohon tuliskan sedikit masukan atau komentar Anda');
      return;
    }

    setIsSubmitting(true);
    try {
      const target = selectedReportId === 'GENERAL' ? 'kalibra' : 'teknisi';
      const saved = await createFeedbackApi({
        target,
        reportId: selectedReport ? selectedReport.id : undefined,
        rating,
        komentar: komentar.trim(),
        tags: selectedTags
      });

      if (selectedReport) {
        setReports((prev) =>
          prev.map((r) =>
            r.id === selectedReport.id
              ? {
                  ...r,
                  feedback: {
                    rating: saved.rating,
                    komentar: saved.komentar,
                    tanggal: saved.tanggal
                  }
                }
              : r
          )
        );
      }

      setFeedbacks((prev) => {
        const filtered = selectedReport
          ? prev.filter((f) => f.reportId !== selectedReport.id)
          : prev;
        return [
          {
            id: saved.id,
            reportId:
              saved.reportId === 'KALIBRA-UMUM' || saved.reportId === 'TEKNISI-UMUM'
                ? undefined
                : saved.reportId,
            reportJudul: saved.judul,
            kategori: saved.kategori,
            lokasi: saved.lokasi,
            teknisiNama: saved.teknisiNama,
            rating: saved.rating,
            komentar: saved.komentar,
            tanggal: saved.tanggal,
            tags: saved.tags
          },
          ...filtered
        ];
      });

      setKomentar('');
      toast.success(
        target === 'kalibra'
          ? 'Feedback untuk Sistem KALIBRA berhasil disimpan dan masuk ke Dashboard Pimpinan & Admin!'
          : 'Feedback untuk Teknisi berhasil disimpan dan langsung masuk ke Dashboard Teknisi!'
      );
      setActiveTab('history');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan feedback ke database.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating = React.useMemo(() => {
    if (feedbacks.length === 0) return '0.0';
    const sum = feedbacks.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / feedbacks.length).toFixed(1);
  }, [feedbacks]);

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        {/* Welcome Header */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Feedback & Penilaian Layanan</h2>
            <p className='text-muted-foreground text-sm'>
              Evaluasi kepuasan hasil penanganan fasilitas kampus oleh teknisi Subbagian Umum & Sarana Prasarana FT UNJ.
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              render={<Link href='/pelapor/riwayat' aria-label='Riwayat Laporan' />}
              size='sm'
            >
              <Icons.page className='mr-1.5 size-4' />
              Lihat Riwayat Laporan
            </Button>
            <Button render={<Link href='/pelapor/buat-laporan' aria-label='Buat Laporan Baru' />} size='sm'>
              <Icons.add className='mr-1.5 size-4' />
              Buat Laporan Baru
            </Button>
          </div>
        </div>

        {/* 3 Metric Overview Cards (Anti-Slop Craftsmanship) */}
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
          {/* Card 1: Laporan Selesai */}
          <div className='relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 shadow-2xs transition-all hover:border-primary/40 flex flex-col justify-between'>
            <div className='flex items-start justify-between gap-3'>
              <div className='space-y-1'>
                <span className='text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
                  Laporan Selesai
                </span>
                <div className='flex items-baseline gap-2 pt-1'>
                  <span className='text-3xl font-extrabold tracking-tight tabular-nums text-foreground'>
                    {completedReports.length}
                  </span>
                  <span className='text-xs text-muted-foreground font-medium'>
                    tiket fasilitas
                  </span>
                </div>
              </div>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20'>
                <Icons.circleCheck className='size-5' />
              </div>
            </div>

            <div className='pt-4 mt-2 border-t border-border/50'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground'>Status penanganan:</span>
                <span className='font-semibold text-foreground inline-flex items-center gap-1.5'>
                  <span className='size-1.5 rounded-full bg-primary inline-block' />
                  100% Dituntaskan
                </span>
              </div>
              <p className='text-[11px] text-muted-foreground/80 mt-1 leading-snug'>
                Fasilitas kampus yang telah tuntas diperbaiki teknisi Sarpras FT UNJ.
              </p>
            </div>
          </div>

          {/* Card 2: Partisipasi Feedback */}
          <div className='relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 shadow-2xs transition-all hover:border-primary/40 flex flex-col justify-between'>
            <div className='flex items-start justify-between gap-3'>
              <div className='space-y-1'>
                <span className='text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
                  Feedback Terkirim
                </span>
                <div className='flex items-baseline gap-2 pt-1'>
                  <span className='text-3xl font-extrabold tracking-tight tabular-nums text-foreground'>
                    {feedbacks.length}
                  </span>
                  <span className='text-xs text-muted-foreground font-medium'>
                    dari {completedReports.length} laporan
                  </span>
                </div>
              </div>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20'>
                <Icons.chat className='size-5' />
              </div>
            </div>

            <div className='pt-4 mt-2 border-t border-border/50'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground'>Tingkat partisipasi:</span>
                <span className='font-semibold text-primary'>
                  {completedReports.length > 0
                    ? `${Math.min(100, Math.round((feedbacks.length / completedReports.length) * 100))}%`
                    : '0%'}
                </span>
              </div>
              <div
                className='w-full bg-muted rounded-full h-1.5 overflow-hidden mt-1.5'
                role='progressbar'
                aria-valuenow={
                  completedReports.length > 0
                    ? Math.min(100, Math.round((feedbacks.length / completedReports.length) * 100))
                    : 0
                }
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className='bg-primary h-full rounded-full transition-all duration-500'
                  style={{
                    width: `${
                      completedReports.length > 0
                        ? Math.min(100, Math.round((feedbacks.length / completedReports.length) * 100))
                        : 0
                    }%`
                  }}
                />
              </div>
              <p className='text-[11px] text-muted-foreground/80 mt-2 leading-snug'>
                {feedbacks.length >= completedReports.length
                  ? 'Semua laporan selesai telah Anda berikan penilaian masukan.'
                  : `${completedReports.length - feedbacks.length} laporan selesai masih menunggu ulasan Anda.`}
              </p>
            </div>
          </div>

          {/* Card 3: Rata-rata Rating Kepuasan */}
          <div className='relative overflow-hidden rounded-xl border border-border/80 bg-card p-5 shadow-2xs transition-all hover:border-amber-500/40 flex flex-col justify-between'>
            <div className='flex items-start justify-between gap-3'>
              <div className='space-y-1'>
                <span className='text-xs font-semibold text-muted-foreground uppercase tracking-wider'>
                  Rata-rata Rating Kepuasan
                </span>
                <div className='flex items-baseline gap-2 pt-1'>
                  <span className='text-3xl font-extrabold tracking-tight tabular-nums text-foreground'>
                    {averageRating}
                  </span>
                  <span className='text-xs text-muted-foreground font-medium'>
                    / 5.0
                  </span>
                </div>
              </div>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20'>
                <Icons.star className='size-5 fill-amber-500' />
              </div>
            </div>

            <div className='pt-4 mt-2 border-t border-border/50'>
              <div className='flex items-center justify-between text-xs'>
                <div className='flex items-center gap-1 text-amber-500'>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Icons.star
                      key={star}
                      className={`size-3.5 ${
                        star <= Math.round(Number(averageRating))
                          ? 'fill-amber-500 text-amber-500'
                          : 'fill-muted text-muted-foreground/30'
                      }`}
                    />
                  ))}
                </div>
                <span className='font-semibold text-xs text-foreground'>
                  {Number(averageRating) >= 4.5
                    ? 'Sangat Puas'
                    : Number(averageRating) >= 3.5
                      ? 'Puas'
                      : 'Cukup'}
                </span>
              </div>
              <p className='text-[11px] text-muted-foreground/80 mt-2 leading-snug'>
                Evaluasi kumulatif kualitas hasil pekerjaan teknisi Sarpras FT UNJ di lokasi.
              </p>
            </div>
          </div>
        </div>

        {/* Tabs: Beri Feedback & Riwayat Feedback */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
          <div className='flex items-center justify-between border-b pb-2.5'>
            <TabsList>
              <TabsTrigger value='form' className='gap-2'>
                <Icons.edit className='size-4' />
                Beri Feedback Baru
              </TabsTrigger>
              <TabsTrigger value='history' className='gap-2'>
                <Icons.star className='size-4' />
                Riwayat Feedback Saya ({feedbacks.length})
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: FORM FEEDBACK */}
          <TabsContent value='form' className='pt-4 space-y-6'>
            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
              {/* Left Column: Form */}
              <div className='lg:col-span-2 space-y-6'>
                <Card>
                  <CardHeader>
                    <CardTitle className='text-lg'>Formulir Kepuasan Layanan</CardTitle>
                    <CardDescription>
                      Pilih laporan perbaikan yang ingin Anda ulas atau berikan masukan umum untuk sarana kampus UNJ.
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <form onSubmit={handleSubmit} className='space-y-6'>
                      {/* Step 1: Pilih Laporan / Opsi Umum */}
                      <div className='space-y-2'>
                        <Label className='text-sm font-semibold'>1. Pilih Laporan Selesai</Label>
                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
                          {completedReports.map((r) => {
                            const isSelected = selectedReportId === r.id;
                            const hasReviewed = feedbacks.some((f) => f.reportId === r.id);
                            return (
                              <button
                                key={r.id}
                                type='button'
                                onClick={() => handleSelectReport(r.id)}
                                className={`text-left p-3 rounded-lg border transition-all text-xs space-y-1 ${
                                  isSelected
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-border hover:bg-muted/50'
                                }`}
                              >
                                <div className='flex items-center justify-between'>
                                  <span className='font-mono font-bold'>{r.id}</span>
                                  {hasReviewed ? (
                                    <Badge variant='outline' className='text-[10px] text-emerald-600 border-emerald-500/30'>
                                      Sudah Dinilai
                                    </Badge>
                                  ) : (
                                    <Badge variant='secondary' className='text-[10px]'>
                                      Siap Dinilai
                                    </Badge>
                                  )}
                                </div>
                                <p className='font-medium text-foreground line-clamp-1'>{r.judul}</p>
                                <p className='text-muted-foreground text-[11px]'>{r.lokasi}</p>
                              </button>
                            );
                          })}

                          {/* Opsi Feedback Umum untuk Teknisi */}
                          <button
                            type='button'
                            onClick={() => handleSelectReport('GENERAL_TEKNISI')}
                            className={`text-left p-3 rounded-lg border transition-all text-xs space-y-1 ${
                              selectedReportId === 'GENERAL_TEKNISI'
                                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                : 'border-border hover:bg-muted/50'
                            }`}
                          >
                            <div className='flex items-center justify-between'>
                              <span className='font-semibold text-primary'>Feedback Teknisi</span>
                              <Badge variant='outline' className='text-[10px]'>
                                Tim Teknisi
                              </Badge>
                            </div>
                            <p className='font-medium text-foreground'>Ulasan Umum Kinerja Teknisi</p>
                            <p className='text-muted-foreground text-[11px]'>Masuk langsung ke Dashboard Teknisi</p>
                          </button>

                          {/* Opsi Feedback Umum untuk Sistem KALIBRA */}
                          <button
                            type='button'
                            onClick={() => handleSelectReport('GENERAL')}
                            className={`text-left p-3 rounded-lg border transition-all text-xs space-y-1 ${
                              selectedReportId === 'GENERAL'
                                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                : 'border-border hover:bg-muted/50'
                            }`}
                          >
                            <div className='flex items-center justify-between'>
                              <span className='font-semibold text-primary'>Feedback KALIBRA</span>
                              <Badge variant='outline' className='text-[10px]'>
                                Sistem &amp; Layanan
                              </Badge>
                            </div>
                            <p className='font-medium text-foreground'>Saran Umum Aplikasi KALIBRA</p>
                            <p className='text-muted-foreground text-[11px]'>Masuk ke Dashboard Pimpinan &amp; Admin</p>
                          </button>
                        </div>
                      </div>

                      {/* Step 2: Rating Penanganan */}
                      <div className='space-y-2 pt-2 border-t'>
                        <Label className='text-sm font-semibold'>2. Tingkat Kepuasan Penanganan</Label>
                        <p className='text-xs text-muted-foreground'>
                          Arahkan kursor atau sentuh bintang untuk memberikan penilaian (1 sampai 5).
                        </p>
                        <div className='flex items-center gap-4 py-2'>
                          <PeekRating
                            value={rating}
                            onChange={(val) => setRating(val || 1)}
                            count={5}
                            labels={[
                              'Sangat Kurang (1/5)',
                              'Kurang (2/5)',
                              'Cukup (3/5)',
                              'Puas (4/5)',
                              'Sangat Puas (5/5)'
                            ]}
                            activeColor='#f59e0b'
                            size={32}
                          />
                          <Badge variant='outline' className='px-3 py-1 font-semibold text-xs border-amber-500/40 text-amber-700 dark:text-amber-400'>
                            {rating === 5
                              ? '★★★★★ Sangat Puas'
                              : rating === 4
                              ? '★★★★☆ Puas'
                              : rating === 3
                              ? '★★★☆☆ Cukup'
                              : rating === 2
                              ? '★★☆☆☆ Kurang'
                              : '★☆☆☆☆ Sangat Kurang'}
                          </Badge>
                        </div>
                      </div>

                      {/* Step 3: Aspek Penilaian */}
                      <div className='space-y-2 pt-2 border-t'>
                        <Label className='text-sm font-semibold'>3. Aspek yang Menonjol (Pilih yang sesuai)</Label>
                        <div className='flex flex-wrap gap-2 pt-1'>
                          {QUICK_ASPECTS.map((aspect) => {
                            const active = selectedTags.includes(aspect);
                            return (
                              <button
                                key={aspect}
                                type='button'
                                onClick={() => toggleTag(aspect)}
                                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                                  active
                                    ? 'bg-primary text-primary-foreground border-primary font-medium'
                                    : 'bg-muted/40 text-muted-foreground hover:bg-muted border-border'
                                }`}
                              >
                                {active && '✓ '}
                                {aspect}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Step 4: Komentar / Ulasan */}
                      <div className='space-y-2 pt-2 border-t'>
                        <Label htmlFor='komentar-feedback' className='text-sm font-semibold'>
                          4. Komentar, Masukan, atau Apresiasi
                        </Label>
                        <Textarea
                          id='komentar-feedback'
                          rows={4}
                          placeholder='Ceritakan pengalaman Anda terkait pengerjaan fasilitas, kebersihan lokasi setelah perbaikan, atau saran untuk peningkatan sarpras kampus...'
                          value={komentar}
                          onChange={(e) => setKomentar(e.target.value)}
                          className='text-sm'
                        />
                      </div>

                      {/* Submit */}
                      <div className='flex items-center justify-end gap-3 pt-4 border-t'>
                        <Button
                          type='submit'
                          disabled={isSubmitting}
                          className='min-w-[160px]'
                        >
                          {isSubmitting ? (
                            <>
                              <Icons.spinner className='mr-2 size-4 animate-spin' />
                              Mengirimkan...
                            </>
                          ) : (
                            <>
                              <Icons.send className='mr-2 size-4' />
                              Kirim Feedback Layanan
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Info & Selected Report Preview */}
              <div className='space-y-4'>
                <Card className='bg-muted/30 border-dashed'>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm font-semibold flex items-center gap-2'>
                      <Icons.info className='size-4 text-primary' />
                      Detail Laporan Terpilih
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='text-xs space-y-3'>
                    {selectedReport ? (
                      <div className='space-y-2'>
                        <div className='flex items-center justify-between'>
                          <span className='font-mono font-bold'>{selectedReport.id}</span>
                          <Badge variant='outline'>{selectedReport.kategori}</Badge>
                        </div>
                        <p className='font-semibold text-foreground text-sm leading-tight'>
                          {selectedReport.judul}
                        </p>
                        <div className='rounded-md border bg-background p-2.5 space-y-1 text-muted-foreground'>
                          <div className='flex items-center gap-1.5'>
                            <Icons.mapPin className='size-3.5 shrink-0' />
                            <span>{selectedReport.lokasi}</span>
                          </div>
                          <div className='flex items-center gap-1.5'>
                            <Icons.user className='size-3.5 shrink-0' />
                            <span>Teknisi: {selectedReport.teknisiNama}</span>
                          </div>
                          <div className='flex items-center gap-1.5'>
                            <Icons.calendar className='size-3.5 shrink-0' />
                            <span>Selesai: {selectedReport.tanggal}</span>
                          </div>
                        </div>

                        {selectedReport.catatanTeknisi && (
                          <div className='rounded-md bg-muted p-2 text-[11px] space-y-0.5'>
                            <span className='font-semibold text-foreground block'>Catatan Teknisi:</span>
                            <span className='text-muted-foreground'>{selectedReport.catatanTeknisi}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className='text-muted-foreground'>
                        Anda memilih feedback umum. Ulasan ini akan ditujukan langsung ke Subbagian Umum & Sarana Prasarana FT UNJ UNJ secara menyeluruh.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-sm font-semibold flex items-center gap-2'>
                      <Icons.sparkles className='size-4 text-amber-500' />
                      Mengapa Feedback Penting?
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='text-xs text-muted-foreground space-y-2 leading-relaxed'>
                    <p>
                      Setiap masukan dari sivitas kampus dievaluasi secara berkala oleh pimpinan Sarpras FT UNJ untuk menilai performa teknisi, mempercepat waktu tanggap (*SLA*), serta memprioritaskan peremajaan fasilitas gedung yang sering terkendala.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: RIWAYAT FEEDBACK SAYA */}
          <TabsContent value='history' className='pt-4 space-y-4'>
            {feedbacks.length === 0 ? (
              <Card className='text-center py-12'>
                <CardContent className='space-y-3'>
                  <Icons.star className='size-10 text-muted-foreground mx-auto opacity-50' />
                  <h3 className='text-base font-semibold'>Belum Ada Feedback yang Dikirimkan</h3>
                  <p className='text-xs text-muted-foreground max-w-sm mx-auto'>
                    Anda belum memberikan penilaian perbaikan fasilitas. Klik tombol di bawah untuk memberikan ulasan pertama Anda.
                  </p>
                  <Button size='sm' onClick={() => setActiveTab('form')} className='mt-2'>
                    Beri Feedback Sekarang
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                {feedbacks.map((fb) => (
                  <Card key={fb.id} className='flex flex-col justify-between'>
                    <CardHeader className='pb-3 space-y-2'>
                      <div className='flex items-start justify-between gap-2'>
                        <div className='space-y-1'>
                          <div className='flex items-center gap-2 flex-wrap'>
                            {fb.reportId ? (
                              <Badge variant='outline' className='font-mono text-[11px]'>
                                {fb.reportId}
                              </Badge>
                            ) : (
                              <Badge variant='secondary' className='text-[11px]'>
                                Feedback Umum
                              </Badge>
                            )}
                            <Badge variant='outline' className='text-[11px]'>
                              {fb.kategori}
                            </Badge>
                          </div>
                          <h4 className='text-sm font-semibold text-foreground leading-snug'>
                            {fb.reportJudul}
                          </h4>
                        </div>

                        {/* Stars */}
                        <div className='flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-md text-amber-600 dark:text-amber-400 font-bold text-xs shrink-0'>
                          <Icons.star className='size-3.5 fill-amber-500' />
                          <span>{fb.rating}.0</span>
                        </div>
                      </div>

                      <div className='text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 pt-1'>
                        <span>📍 {fb.lokasi}</span>
                        <span className='hidden sm:inline'>•</span>
                        <span>Teknisi: {fb.teknisiNama}</span>
                      </div>
                    </CardHeader>

                    <CardContent className='pb-3 space-y-3'>
                      {/* Komentar box */}
                      <div className='rounded-lg border bg-muted/40 p-3 text-xs italic text-foreground leading-relaxed'>
                        &ldquo;{fb.komentar}&rdquo;
                      </div>

                      {/* Aspect Tags */}
                      {fb.tags && fb.tags.length > 0 && (
                        <div className='flex flex-wrap gap-1.5'>
                          {fb.tags.map((tag) => (
                            <span
                              key={tag}
                              className='inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground'
                            >
                              ✓ {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>

                    <CardFooter className='border-t pt-3 pb-3 flex items-center justify-between text-xs text-muted-foreground'>
                      <span>Diberikan pada {fb.tanggal}</span>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 text-xs px-2 text-primary hover:text-primary'
                        onClick={() => {
                          if (fb.reportId) {
                            handleSelectReport(fb.reportId);
                          } else {
                            handleSelectReport('GENERAL');
                          }
                          setActiveTab('form');
                        }}
                      >
                        <Icons.edit className='mr-1 size-3' />
                        Ubah Ulasan
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
