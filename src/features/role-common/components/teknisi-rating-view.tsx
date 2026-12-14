'use client';

import * as React from 'react';
import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import {
  computeSatisfactionSummary,
  type FeedbackReviewEntry
} from '@/lib/laporan-stats';
import { fetchFeedbackList, toFeedbackReviewEntry } from '@/lib/feedback-client';

interface TeknisiRatingViewProps {
  teknisiName?: string;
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

export default function TeknisiRatingView({
  teknisiName: _teknisiName = 'Budi Santoso'
}: TeknisiRatingViewProps) {
  const [starFilter, setStarFilter] = React.useState<number | 'ALL'>('ALL');
  const [reviews, setReviews] = React.useState<FeedbackReviewEntry[]>([]);

  React.useEffect(() => {
    fetchFeedbackList({ target: 'teknisi' })
      .then((list) => setReviews(list.map(toFeedbackReviewEntry)))
      .catch(() => {});
  }, []);

  const summary = React.useMemo(() => computeSatisfactionSummary(reviews), [reviews]);

  // Hitung jumlah tag pujian terbanyak (gaya rating driver Shopee/Ojol)
  const complimentCounts = React.useMemo(() => {
    const map = new Map<string, number>();
    summary.reviews.forEach((rev) => {
      rev.tags.forEach((tag) => {
        map.set(tag, (map.get(tag) || 0) + 1);
      });
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [summary.reviews]);

  const filteredReviews: FeedbackReviewEntry[] = React.useMemo(() => {
    if (starFilter === 'ALL') return summary.reviews;
    return summary.reviews.filter((r) => r.rating === starFilter);
  }, [summary.reviews, starFilter]);

  const performanceTier =
    summary.averageRating >= 4.7
      ? 'Teknisi Bintang Lima'
      : summary.averageRating >= 4.2
        ? 'Performa Prima'
        : 'Performa Baik';

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6 pb-10'>
        {/* Header */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2 flex-wrap'>
              <h2 className='text-2xl font-bold tracking-tight'>
                Kepuasan Pelanggan &amp; Rating Kinerja
              </h2>
              <Badge variant='outline' className='text-xs'>
                Kinerja Teknisi
              </Badge>
            </div>
            <p className='text-muted-foreground text-sm mt-0.5'>
              Ringkasan rating bintang, apresiasi sivitas, dan ulasan hasil perbaikan yang Anda
              kerjakan di FT UNJ.
            </p>
          </div>
          <Badge variant='secondary' className='w-fit text-xs gap-1.5 py-1 px-3'>
            <Icons.shieldCheck className='size-3.5 text-primary' />
            <span>{performanceTier}</span>
          </Badge>
        </div>

        {/* Kartu Ringkasan Skor Kinerja Teknisi (Gaya Profil Rating Driver) */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-12'>
          <Card className='lg:col-span-5'>
            <CardHeader className='pb-3'>
              <CardDescription>Skor Rating Kinerja Anda</CardDescription>
              <div className='flex items-baseline gap-2 pt-1'>
                <span className='text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums text-foreground'>
                  {summary.averageRating.toFixed(1)}
                </span>
                <span className='text-sm text-muted-foreground font-medium'>/ 5.0</span>
              </div>
              <div className='flex items-center gap-2.5 pt-1'>
                {renderStars(summary.averageRating, 'size-4')}
                <span className='text-xs text-muted-foreground'>
                  Dari <strong className='text-foreground'>{summary.totalReviews} ulasan</strong>{' '}
                  perbaikan selesai
                </span>
              </div>
            </CardHeader>
            <CardContent className='space-y-3 pt-2 border-t'>
              <div className='grid grid-cols-3 gap-2 text-center'>
                <div className='rounded-lg border bg-muted/30 p-2.5'>
                  <span className='text-lg font-bold tabular-nums text-foreground block'>
                    {summary.csatPercentage}%
                  </span>
                  <span className='text-[11px] text-muted-foreground'>Pelapor Puas</span>
                </div>
                <div className='rounded-lg border bg-muted/30 p-2.5'>
                  <span className='text-lg font-bold tabular-nums text-foreground block'>96%</span>
                  <span className='text-[11px] text-muted-foreground'>Tepat SLA</span>
                </div>
                <div className='rounded-lg border bg-muted/30 p-2.5'>
                  <span className='text-lg font-bold tabular-nums text-foreground block'>
                    {summary.reviews.filter((r) => r.rating === 5).length}
                  </span>
                  <span className='text-[11px] text-muted-foreground'>Bintang 5</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Distribusi Bintang + Pujian Terbanyak Pelapor */}
          <Card className='lg:col-span-7 flex flex-col justify-between'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base font-semibold'>
                Distribusi Penilaian &amp; Apresiasi Pelapor
              </CardTitle>
              <CardDescription className='text-xs'>
                Rincian rating bintang 1–5 dan lencana pujian yang diberikan sivitas pada tiket
                perbaikan Anda.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-5'>
              {/* Distribusi 5 -> 1 */}
              <div className='space-y-2'>
                {summary.distribution.map((row) => (
                  <div key={row.stars} className='flex items-center gap-3 text-xs'>
                    <div className='flex items-center gap-1 w-10 shrink-0 font-medium tabular-nums'>
                      <span>{row.stars}</span>
                      <Icons.star className='size-3 text-amber-500 fill-amber-500' />
                    </div>
                    <div className='h-2 flex-1 rounded-full bg-muted overflow-hidden'>
                      <div
                        className='h-full rounded-full bg-primary transition-all duration-500'
                        style={{ width: `${row.percentage}%` }}
                      />
                    </div>
                    <span className='w-16 text-right text-muted-foreground tabular-nums'>
                      {row.count} ({row.percentage}%)
                    </span>
                  </div>
                ))}
              </div>

              {/* Pujian Cepat ala Driver Shopee/Ojol */}
              <div className='pt-3 border-t space-y-2'>
                <span className='text-xs font-semibold text-foreground block'>
                  Apresiasi Paling Sering Diterima:
                </span>
                <div className='flex flex-wrap gap-2'>
                  {complimentCounts.map(([tag, count]) => (
                    <Badge
                      key={tag}
                      variant='outline'
                      className='text-xs py-1 px-2.5 font-normal gap-1.5 bg-muted/20'
                    >
                      <Icons.check className='size-3 text-primary' />
                      <span>{tag}</span>
                      <span className='font-semibold text-foreground tabular-nums'>({count})</span>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter & Daftar Ulasan Pekerjaan Teknisi */}
        <Card>
          <CardHeader className='border-b pb-4'>
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Ulasan Perbaikan dari Pelapor
                </CardTitle>
                <CardDescription className='text-xs'>
                  Komentar langsung dari sivitas terhadap tiket yang telah Anda selesaikan.
                </CardDescription>
              </div>
              <div className='flex items-center gap-1.5 flex-wrap'>
                <Button
                  size='sm'
                  variant={starFilter === 'ALL' ? 'default' : 'outline'}
                  className='h-8 text-xs px-3'
                  onClick={() => setStarFilter('ALL')}
                >
                  Semua ({summary.totalReviews})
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
          </CardHeader>
          <CardContent className='divide-y p-0'>
            {filteredReviews.length === 0 ? (
              <div className='py-12 text-center text-sm text-muted-foreground'>
                Belum ada ulasan dengan rating {starFilter} bintang.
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
                    className='p-4 sm:p-5 space-y-3 hover:bg-muted/20 transition-colors'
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

                    <div className='flex items-center gap-1.5 flex-wrap pl-0 sm:pl-12'>
                      <Badge variant='secondary' className='text-[11px] font-normal'>
                        {rev.kategori}
                      </Badge>
                      {rev.tags.map((tag) => (
                        <Badge key={tag} variant='outline' className='text-[11px] font-normal'>
                          {tag}
                        </Badge>
                      ))}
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
