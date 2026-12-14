'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardAction
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { computeSatisfactionSummary, getSystemMetrics } from '@/lib/laporan-stats';
import { fetchLaporanList } from '@/lib/laporan-client';
import { fetchFeedbackList, toFeedbackReviewEntry } from '@/lib/feedback-client';
import type { FeedbackApiEntry } from '@/app/api/feedback/route';
import type { LaporanItem } from '@/lib/mock/unj-fix';
import {
  PimpinanBarGraph,
  PimpinanKategoriChart,
  TitikRawanKerusakanChart,
  LaporanBelumSelesaiChart
} from './components/pimpinan-charts';

export default function PimpinanDashboardPage() {
  const [reports, setReports] = React.useState<LaporanItem[]>([]);
  const [feedbackEntries, setFeedbackEntries] = React.useState<FeedbackApiEntry[]>([]);

  React.useEffect(() => {
    fetchLaporanList()
      .then((list) => setReports(list))
      .catch(() => {});

    fetchFeedbackList()
      .then((list) => setFeedbackEntries(list))
      .catch(() => {});
  }, []);

  const metrics = React.useMemo(
    () => getSystemMetrics(reports.length > 0 ? reports : undefined),
    [reports]
  );
  const satisfaction = React.useMemo(
    () =>
      feedbackEntries.length > 0
        ? computeSatisfactionSummary(feedbackEntries.map(toFeedbackReviewEntry))
        : metrics.satisfaction,
    [feedbackEntries, metrics.satisfaction]
  );

  const summaryCards = [
    {
      desc: 'Total Laporan',
      val: String(metrics.totalLaporan),
      badge: (
        <Badge variant='outline'>
          <Icons.trendingUp className='mr-1 size-3' />
          Live DB
        </Badge>
      ),
      footer: 'Akumulasi laporan tersimpan di database'
    },
    {
      desc: 'Menunggu Penugasan',
      val: String(metrics.menungguCount),
      badge: <Badge variant='secondary'>Antrean</Badge>,
      footer: 'Verifikasi & disposisi teknisi Sarpras FT UNJ'
    },
    {
      desc: 'Sedang Diproses',
      val: String(metrics.diprosesCount),
      badge: <Badge variant='outline'>Dikerjakan</Badge>,
      footer: 'Penanganan aktif di lapangan'
    },
    {
      desc: 'Telah Selesai',
      val: String(metrics.selesaiCount),
      badge: (
        <Badge variant='default'>
          <Icons.check className='mr-1 size-3' />
          {metrics.selesaiPercentage}%
        </Badge>
      ),
      footer: 'Fasilitas berfungsi normal kembali'
    },
    {
      desc: 'Indeks Kepuasan',
      val: `${satisfaction.averageRating.toFixed(1)}`,
      valSuffix: '/ 5.0',
      badge: (
        <Badge variant='outline'>
          <Icons.star className='mr-1 size-3 text-amber-500 fill-amber-500' />
          {satisfaction.csatPercentage}% CSAT
        </Badge>
      ),
      footer: `Dari ${satisfaction.totalReviews} ulasan sivitas FT UNJ`,
      linkHref: '/pimpinan/kepuasan',
      linkLabel: 'Ulasan'
    }
  ];

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6 pb-10'>
        {/* Welcome Header */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Dashboard Pimpinan</h2>
            <p className='text-muted-foreground text-sm'>
              Ringkasan eksekutif pemeliharaan fasilitas, titik rawan gedung, dan indeks kepuasan
              sivitas FT UNJ.
            </p>
          </div>
          <div className='flex items-center gap-2 flex-wrap'>
            <Button
              variant='outline'
              render={<Link href='/pimpinan/kepuasan' aria-label='Kepuasan Pelanggan' />}
              size='sm'
            >
              <Icons.star className='mr-1.5 size-4 text-amber-500' />
              Kepuasan Pelanggan
            </Button>
            <Button
              variant='outline'
              render={<Link href='/pimpinan/laporan' aria-label='Laporan Fasilitas' />}
              size='sm'
            >
              <Icons.product className='mr-1.5 size-4' />
              Laporan Fasilitas
            </Button>
            <div className='hidden sm:inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground'>
              <span className='size-2 rounded-full bg-emerald-500' />
              Sistem Aktif • Realtime Sync
            </div>
          </div>
        </div>

        {/* 5 Summary KPI Cards (Termasuk Indeks Kepuasan) */}
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'>
          {summaryCards.map((item, idx) => (
            <motion.div
              key={item.desc}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.05 * idx,
                ease: [0.16, 1, 0.3, 1]
              }}
            >
              <Card className='h-full'>
                <CardHeader>
                  <CardDescription>{item.desc}</CardDescription>
                  <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl whitespace-nowrap'>
                    {item.val}
                    {item.valSuffix && (
                      <span className='ml-1 text-sm font-normal text-muted-foreground'>
                        {item.valSuffix}
                      </span>
                    )}
                  </CardTitle>
                  <CardAction>{item.badge}</CardAction>
                </CardHeader>
                <CardFooter className='text-xs text-muted-foreground flex items-center justify-between gap-2'>
                  <span>{item.footer}</span>
                  {item.linkHref && (
                    <Link
                      href={item.linkHref}
                      className='text-primary font-medium hover:underline shrink-0'
                    >
                      {item.linkLabel}
                    </Link>
                  )}
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Baris 1: Penanganan Bulanan (Bar) & Kategori Kerusakan (Donut + Legenda) */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-7'>
          <div className='col-span-1 lg:col-span-4'>
            <PimpinanBarGraph />
          </div>
          <div className='col-span-1 lg:col-span-3'>
            <PimpinanKategoriChart />
          </div>
        </div>

        {/* Baris 2: Titik Rawan Kerusakan FT UNJ (Peta Panas) & Laporan Belum Selesai (Grafik Area) */}
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-7'>
          <div className='col-span-1 lg:col-span-4'>
            <TitikRawanKerusakanChart />
          </div>
          <div className='col-span-1 lg:col-span-3'>
            <LaporanBelumSelesaiChart />
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
