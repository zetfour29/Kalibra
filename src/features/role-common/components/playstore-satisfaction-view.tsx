'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { computeSatisfactionSummary } from '@/lib/laporan-stats';
import { fetchFeedbackList, toFeedbackReviewEntry } from '@/lib/feedback-client';
import type { FeedbackApiEntry } from '@/app/api/feedback/route';
import { DAFTAR_GEDUNG } from '@/lib/mock/unj-fix';
import { APP_NAME } from '@/lib/brand';

interface PlaystoreSatisfactionViewProps {
  portalLabel: string;
}

function renderStars(rating: number, sizeClass = 'size-4') {
  return (
    <div className='inline-flex items-center gap-0.5' aria-label={`Rating ${rating} dari 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icons.star
          key={star}
          className={cn(
            sizeClass,
            star <= Math.round(rating)
              ? 'text-amber-500 fill-amber-500'
              : 'text-muted-foreground/30'
          )}
        />
      ))}
    </div>
  );
}

export default function PlaystoreSatisfactionView({ portalLabel }: PlaystoreSatisfactionViewProps) {
  const [feedbackEntries, setFeedbackEntries] = React.useState<FeedbackApiEntry[]>([]);
  const [targetFilter, setTargetFilter] = React.useState<'ALL' | 'kalibra' | 'teknisi'>('ALL');

  React.useEffect(() => {
    fetchFeedbackList()
      .then((list) => setFeedbackEntries(list))
      .catch(() => {});
  }, []);

  const scopedEntries = React.useMemo(() => {
    if (targetFilter === 'ALL') return feedbackEntries;
    return feedbackEntries.filter((f) => f.target === targetFilter);
  }, [feedbackEntries, targetFilter]);

  const satisfaction = React.useMemo(
    () => computeSatisfactionSummary(scopedEntries.map(toFeedbackReviewEntry)),
    [scopedEntries]
  );

  const [starFilter, setStarFilter] = React.useState<number | 'ALL'>('ALL');
  const [gedungFilter, setGedungFilter] = React.useState<string>('ALL');
  const [search, setSearch] = React.useState('');

  const filteredReviews = React.useMemo(() => {
    return satisfaction.reviews.filter((rev) => {
      const matchStar = starFilter === 'ALL' || rev.rating === starFilter;
      const matchGedung = gedungFilter === 'ALL' || rev.gedung === gedungFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        rev.pelaporNama.toLowerCase().includes(q) ||
        rev.komentar.toLowerCase().includes(q) ||
        rev.judul.toLowerCase().includes(q) ||
        rev.teknisiNama.toLowerCase().includes(q) ||
        rev.reportId.toLowerCase().includes(q);
      return matchStar && matchGedung && matchSearch;
    });
  }, [satisfaction.reviews, starFilter, gedungFilter, search]);

  const aspectScores = [
    { label: 'Kecepatan Respon Sarpras FT UNJ', score: 4.8 },
    { label: 'Kualitas Hasil Perbaikan', score: satisfaction.averageRating },
    { label: 'Kemudahan Aplikasi KALIBRA', score: 4.9 },
    { label: 'Komunikasi & Keramahan', score: 4.7 }
  ];

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6 pb-10'>
        {/* Header */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2 flex-wrap'>
              <h2 className='text-2xl font-bold tracking-tight'>Kepuasan Pelanggan</h2>
              <Badge variant='secondary' className='text-xs'>
                {portalLabel}
              </Badge>
            </div>
            <p className='text-muted-foreground text-sm mt-0.5'>
              Evaluasi kepuasan layanan sistem {APP_NAME} secara menyeluruh berdasarkan rating
              bintang dan ulasan sivitas FT UNJ.
            </p>
          </div>
          <Badge variant='outline' className='w-fit text-xs gap-1.5 py-1 px-3'>
            <Icons.check className='size-3.5 text-primary' />
            <span>{satisfaction.csatPercentage}% Indeks Kepuasan (CSAT)</span>
          </Badge>
        </div>

        {/* Ringkasan Gaya Play Store: Rating Besar Kiri + Distribusi Bar 5->1 Kanan */}
        <Card>
          <CardHeader className='pb-3'>
            <CardTitle className='text-base font-semibold'>
              Rating &amp; Ulasan Layanan {APP_NAME}
            </CardTitle>
            <CardDescription className='text-xs'>
              Penilaian terverifikasi dari sivitas akademika setelah tiket perbaikan sarana
              prasarana dinyatakan selesai.
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='grid grid-cols-1 md:grid-cols-12 gap-6 items-center'>
              {/* Kiri: Angka Skor Besar Gaya Play Store */}
              <div className='md:col-span-4 flex flex-col items-center md:items-start text-center md:text-left space-y-2 md:border-r md:pr-6'>
                <span className='text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums text-foreground leading-none'>
                  {satisfaction.averageRating.toFixed(1)}
                </span>
                {renderStars(satisfaction.averageRating, 'size-5')}
                <p className='text-xs text-muted-foreground'>
                  Berdasarkan{' '}
                  <strong className='text-foreground'>{satisfaction.totalReviews} ulasan</strong>{' '}
                  terverifikasi
                </p>
                <div className='pt-1 flex items-center gap-2'>
                  <Badge variant='default' className='text-xs'>
                    {satisfaction.csatPercentage}% Puas
                  </Badge>
                  <Badge variant='outline' className='text-xs'>
                    {feedbackEntries.filter((f) => f.target === 'kalibra').length} KALIBRA •{' '}
                    {feedbackEntries.filter((f) => f.target === 'teknisi').length} Teknisi
                  </Badge>
                </div>
              </div>

              {/* Kanan: Distribusi Horizontal Bar Bintang 5 -> 1 Gaya Play Store */}
              <div className='md:col-span-8 space-y-2.5'>
                {satisfaction.distribution.map((row) => (
                  <button
                    key={row.stars}
                    type='button'
                    onClick={() =>
                      setStarFilter((prev) => (prev === row.stars ? 'ALL' : row.stars))
                    }
                    className={cn(
                      'w-full flex items-center gap-3 text-xs rounded-lg px-2 py-1 transition-colors cursor-pointer',
                      starFilter === row.stars ? 'bg-primary/10' : 'hover:bg-muted/50'
                    )}
                    title={`Filter ulasan ${row.stars} bintang`}
                  >
                    <span className='w-4 font-semibold tabular-nums text-foreground text-right'>
                      {row.stars}
                    </span>
                    <Icons.star className='size-3.5 text-amber-500 fill-amber-500 shrink-0' />
                    <div className='h-2.5 flex-1 rounded-full bg-muted overflow-hidden'>
                      <div
                        className='h-full rounded-full bg-primary transition-all duration-500'
                        style={{ width: `${row.percentage}%` }}
                      />
                    </div>
                    <span className='w-20 text-right text-muted-foreground tabular-nums'>
                      {row.count} ({row.percentage}%)
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Aspek Evaluasi Layanan Sistem */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t'>
              {aspectScores.map((aspect) => (
                <div key={aspect.label} className='rounded-xl border bg-muted/20 p-3 space-y-1'>
                  <span className='text-[11px] text-muted-foreground block'>{aspect.label}</span>
                  <div className='flex items-center justify-between'>
                    <span className='text-lg font-bold tabular-nums text-foreground'>
                      {aspect.score.toFixed(1)}
                    </span>
                    {renderStars(aspect.score, 'size-3')}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Daftar Ulasan Sivitas + Filter */}
        <Card>
          <CardHeader className='border-b space-y-3 pb-4'>
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
              <div>
                <CardTitle className='text-base font-semibold'>Ulasan Sivitas Kampus</CardTitle>
                <CardDescription className='text-xs'>
                  Menampilkan {filteredReviews.length} dari {satisfaction.totalReviews} ulasan
                  layanan fasilitas FT UNJ.
                </CardDescription>
              </div>
              <div className='flex items-center gap-1.5 flex-wrap'>
                <Button
                  size='sm'
                  variant={starFilter === 'ALL' ? 'default' : 'outline'}
                  className='h-8 text-xs px-3'
                  onClick={() => setStarFilter('ALL')}
                >
                  Semua ({satisfaction.totalReviews})
                </Button>
                {[5, 4, 3, 2, 1].map((s) => (
                  <Button
                    key={s}
                    size='sm'
                    variant={starFilter === s ? 'default' : 'outline'}
                    className='h-8 text-xs px-2.5 gap-1'
                    onClick={() => setStarFilter(s)}
                  >
                    <span>{s}</span>
                    <Icons.star className='size-3 text-amber-500 fill-amber-500' />
                  </Button>
                ))}
              </div>
            </div>

            <div className='flex items-center gap-1.5 flex-wrap'>
              <Button
                size='sm'
                variant={targetFilter === 'ALL' ? 'default' : 'outline'}
                className='h-7.5 text-xs px-3'
                onClick={() => setTargetFilter('ALL')}
              >
                Semua Tujuan ({feedbackEntries.length})
              </Button>
              <Button
                size='sm'
                variant={targetFilter === 'kalibra' ? 'default' : 'outline'}
                className='h-7.5 text-xs px-3'
                onClick={() => setTargetFilter('kalibra')}
              >
                Feedback KALIBRA ({feedbackEntries.filter((f) => f.target === 'kalibra').length})
              </Button>
              <Button
                size='sm'
                variant={targetFilter === 'teknisi' ? 'default' : 'outline'}
                className='h-7.5 text-xs px-3'
                onClick={() => setTargetFilter('teknisi')}
              >
                Feedback Teknisi ({feedbackEntries.filter((f) => f.target === 'teknisi').length})
              </Button>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 gap-2.5'>
              <div className='relative'>
                <Icons.search className='absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Cari nama pelapor, teknisi, ID laporan, atau komentar...'
                  className='pl-8.5 h-8.5 text-xs'
                />
              </div>
              <NativeSelect
                value={gedungFilter}
                onChange={(e) => setGedungFilter(e.target.value)}
                className='h-8.5 text-xs bg-background'
              >
                <NativeSelectOption value='ALL'>Semua Gedung Kampus A / FT UNJ</NativeSelectOption>
                {DAFTAR_GEDUNG.map((g) => (
                  <NativeSelectOption key={g} value={g}>
                    Gedung {g}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </CardHeader>

          <CardContent className='divide-y p-0'>
            {filteredReviews.length === 0 ? (
              <div className='py-12 text-center text-sm text-muted-foreground'>
                Tidak ada ulasan yang sesuai dengan filter pilihan Anda.
              </div>
            ) : (
              filteredReviews.map((rev) => {
                const initials = rev.pelaporNama
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase();

                return (
                  <div
                    key={rev.id}
                    className='p-4 sm:p-5 space-y-2.5 hover:bg-muted/20 transition-colors'
                  >
                    <div className='flex flex-col sm:flex-row sm:items-start justify-between gap-2'>
                      <div className='flex items-center gap-3'>
                        <div className='size-9 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0'>
                          {initials}
                        </div>
                        <div>
                          <div className='flex items-center gap-2 flex-wrap'>
                            <span className='text-sm font-semibold text-foreground'>
                              {rev.pelaporNama}
                            </span>
                            <span className='font-mono text-[11px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground'>
                              {rev.reportId}
                            </span>
                          </div>
                          <p className='text-xs text-muted-foreground'>
                            {rev.judul} • {rev.lokasi}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-2 shrink-0'>
                        {renderStars(rev.rating, 'size-3.5')}
                        <span className='text-xs text-muted-foreground tabular-nums'>
                          {rev.tanggal}
                        </span>
                      </div>
                    </div>

                    <p className='text-sm text-foreground/90 leading-relaxed pl-0 sm:pl-12'>
                      &ldquo;{rev.komentar}&rdquo;
                    </p>

                    <div className='flex items-center justify-between gap-2 flex-wrap pl-0 sm:pl-12 pt-1'>
                      <div className='flex items-center gap-1.5 flex-wrap'>
                        <Badge variant='secondary' className='text-[11px] font-normal'>
                          {rev.kategori}
                        </Badge>
                        {rev.tags.map((tag) => (
                          <Badge key={tag} variant='outline' className='text-[11px] font-normal'>
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <span className='text-[11px] text-muted-foreground'>
                        Ditangani oleh:{' '}
                        <strong className='text-foreground'>{rev.teknisiNama}</strong>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
