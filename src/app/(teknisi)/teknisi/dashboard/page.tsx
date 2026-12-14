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
  CardTitle,
  CardAction
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Icons } from '@/components/icons';
import { LaporanItem } from '@/lib/mock/unj-fix';
import { normalizeReportStatus } from '@/lib/constants/report-status';
import { fetchLaporanList } from '@/lib/laporan-client';
import { fetchFeedbackList, toFeedbackReviewEntry } from '@/lib/feedback-client';
import { computeSatisfactionSummary, type FeedbackReviewEntry } from '@/lib/laporan-stats';
import ReportDetailDialog from '@/features/role-common/components/report-detail-dialog';
import { StatusBadge } from '@/features/role-common/components/status-badge';
import { cn } from '@/lib/utils';

function renderStatusBadge(status: LaporanItem['status']) {
  return <StatusBadge status={status} />;
}

export default function TeknisiDashboardPage() {
  const [selectedReport, setSelectedReport] = React.useState<LaporanItem | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);

  const [allReports, setAllReports] = React.useState<LaporanItem[]>([]);
  const [teknisiReviews, setTeknisiReviews] = React.useState<FeedbackReviewEntry[]>([]);

  React.useEffect(() => {
    fetchLaporanList()
      .then((list) => setAllReports(list))
      .catch(() => {});

    fetchFeedbackList({ target: 'teknisi' })
      .then((list) => setTeknisiReviews(list.map(toFeedbackReviewEntry)))
      .catch(() => {});
  }, []);

  // Filter laporan sesuai siklus kerja Teknisi (DITUGASKAN -> DALAM_PERBAIKAN -> MENUNGGU_PERSETUJUAN -> SELESAI)
  const myTasks = React.useMemo(
    () =>
      allReports.filter((l) => {
        const st = normalizeReportStatus(l.status);
        return (
          st === 'DITUGASKAN' ||
          st === 'DALAM_PERBAIKAN' ||
          st === 'MENUNGGU_PERSETUJUAN' ||
          st === 'SELESAI'
        );
      }),
    [allReports]
  );

  const ditugaskan = myTasks.filter(
    (t) => normalizeReportStatus(t.status) === 'DITUGASKAN'
  ).length;
  const dikerjakan = myTasks.filter((t) => {
    const st = normalizeReportStatus(t.status);
    return st === 'DALAM_PERBAIKAN' || st === 'MENUNGGU_PERSETUJUAN';
  }).length;
  const selesai = myTasks.filter((t) => normalizeReportStatus(t.status) === 'SELESAI').length;
  const ratingSummary = React.useMemo(
    () => computeSatisfactionSummary(teknisiReviews),
    [teknisiReviews]
  );

  const handleRowClick = (item: LaporanItem) => {
    setSelectedReport(item);
    setDetailOpen(true);
  };

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6 pb-8'>
        {/* Header */}
        <div className='flex flex-col lg:flex-row lg:items-center justify-between gap-4'>
          <div className='min-w-0'>
            <h2 className='text-2xl font-bold tracking-tight'>Dashboard Teknisi</h2>
            <p className='text-muted-foreground text-sm'>
              Ringkasan disposisi tugas perbaikan dan evaluasi kinerja penanganan sarana prasarana
              FT UNJ.
            </p>
          </div>
          <div className='flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap'>
            <Button
              variant='outline'
              render={<Link href='/teknisi/kepuasan' aria-label='Kepuasan Pelanggan' />}
              size='sm'
              className='whitespace-nowrap'
            >
              <Icons.star className='mr-1.5 size-4 text-amber-500' />
              Kepuasan Pelanggan
            </Button>
            <Button
              render={<Link href='/teknisi/tugas' aria-label='Kelola Laporan Ditugaskan' />}
              size='sm'
              className='whitespace-nowrap'
            >
              <Icons.clipboardCheck className='mr-1.5 size-4' />
              Kelola Laporan Ditugaskan
            </Button>
          </div>
        </div>

        {/* 4 Summary KPI Cards — Rating Kinerja Teknisi tepat di sebelah kanan Selesai Diperbaiki */}
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <Card className='h-full'>
            <CardHeader>
              <CardDescription>Ditugaskan (Antrean)</CardDescription>
              <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                {ditugaskan}
              </CardTitle>
              <CardAction>
                <Badge variant='secondary'>Menunggu</Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className='text-xs text-muted-foreground'>
              Perlu dilakukan survei dan pengecekan lokasi
            </CardFooter>
          </Card>

          <Card className='h-full'>
            <CardHeader>
              <CardDescription>Sedang Dikerjakan</CardDescription>
              <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                {dikerjakan}
              </CardTitle>
              <CardAction>
                <Badge variant='outline'>Diproses</Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className='text-xs text-muted-foreground'>
              Dalam penanganan teknisi aktif di lapangan
            </CardFooter>
          </Card>

          <Card className='h-full'>
            <CardHeader>
              <CardDescription>Selesai Diperbaiki</CardDescription>
              <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                {selesai}
              </CardTitle>
              <CardAction>
                <Badge variant='default'>
                  <Icons.check className='mr-1 size-3' />
                  Selesai
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className='text-xs text-muted-foreground'>
              Pekerjaan selesai dan fungsi normal kembali
            </CardFooter>
          </Card>

          {/* Kartu KPI Baru: Rating Kinerja Teknisi */}
          <Card className='h-full'>
            <CardHeader>
              <CardDescription>Rating Kinerja Teknisi</CardDescription>
              <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl whitespace-nowrap'>
                {ratingSummary.averageRating.toFixed(1)}{' '}
                <span className='text-sm font-normal text-muted-foreground'>/ 5.0</span>
              </CardTitle>
              <CardAction>
                <Badge variant='outline'>
                  <Icons.star className='mr-1 size-3 text-amber-500 fill-amber-500' />
                  {ratingSummary.csatPercentage}%
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className='text-xs text-muted-foreground flex items-center justify-between gap-2'>
              <span>Dari {ratingSummary.totalReviews} ulasan pelapor</span>
              <Link
                href='/teknisi/kepuasan'
                className='text-primary font-medium hover:underline shrink-0'
              >
                Detail
              </Link>
            </CardFooter>
          </Card>
        </div>

        {/* Tabel Tugas Terbaru */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle className='text-base font-semibold'>Tugas Penanganan Terbaru</CardTitle>
                <CardDescription className='text-xs'>
                  Daftar laporan yang memerlukan tindakan dan penanganan teknis.
                </CardDescription>
              </div>
              <Button
                variant='ghost'
                size='sm'
                render={<Link href='/teknisi/tugas' aria-label='Buka Semua Tugas' />}
              >
                Buka Semua Tugas
                <Icons.chevronRight className='ml-1 size-3.5' />
              </Button>
            </div>
          </CardHeader>
          <CardContent className='p-0 overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-[115px]'>ID Laporan</TableHead>
                  <TableHead>Kendala Sarana</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Lokasi &amp; Ruang</TableHead>
                  <TableHead className='w-[110px]'>Tanggal Lapor</TableHead>
                  <TableHead className='w-[168px] text-center'>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myTasks.map((item) => (
                  <TableRow
                    key={item.id}
                    onClick={() => handleRowClick(item)}
                    className='cursor-pointer hover:bg-muted/50 transition-colors'
                  >
                    <TableCell className='font-mono text-xs font-semibold whitespace-nowrap'>
                      {item.id}
                    </TableCell>
                    <TableCell className='font-medium max-w-[200px] truncate'>
                      {item.judul}
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline' className='text-xs font-normal whitespace-nowrap'>
                        {item.kategori}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-xs text-muted-foreground max-w-[180px] truncate'>
                      {item.lokasi}
                    </TableCell>
                    <TableCell className='text-xs text-muted-foreground whitespace-nowrap'>
                      {item.tanggal}
                    </TableCell>
                    <TableCell className='text-center'>{renderStatusBadge(item.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className='border-t py-3 text-xs text-muted-foreground flex justify-between items-center'>
            <span>Menampilkan antrean tugas aktif teknisi Sarpras FT UNJ</span>
            <span className='italic'>Klik baris untuk membuka rincian penugasan</span>
          </CardFooter>
        </Card>

        {/* Ringkasan Ulasan Kinerja Teknisi (Konteks Kepuasan Pelanggan) */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between gap-2'>
              <div>
                <CardTitle className='text-base font-semibold'>Ulasan Kinerja Terbaru</CardTitle>
                <CardDescription className='text-xs'>
                  Penilaian langsung dari pelapor atas hasil perbaikan yang Anda kerjakan.
                </CardDescription>
              </div>
              <Button
                variant='ghost'
                size='sm'
                render={<Link href='/teknisi/kepuasan' aria-label='Lihat Semua Ulasan' />}
              >
                Lihat Semua Ulasan
                <Icons.chevronRight className='ml-1 size-3.5' />
              </Button>
            </div>
          </CardHeader>
          <CardContent className='grid grid-cols-1 md:grid-cols-3 gap-3'>
            {ratingSummary.reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className='rounded-xl border bg-muted/20 p-3.5 space-y-2 flex flex-col justify-between'
              >
                <div className='space-y-1.5'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='text-xs font-semibold text-foreground truncate'>
                      {rev.pelaporNama}
                    </span>
                    <div className='inline-flex items-center gap-0.5 shrink-0'>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Icons.star
                          key={s}
                          className={cn(
                            'size-3',
                            s <= rev.rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-muted-foreground/30'
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <p className='text-[11px] text-muted-foreground truncate'>
                    {rev.reportId} • {rev.judul}
                  </p>
                  <p className='text-xs text-foreground/90 leading-relaxed line-clamp-2'>
                    &ldquo;{rev.komentar}&rdquo;
                  </p>
                </div>
                <div className='flex items-center gap-1 flex-wrap pt-1'>
                  {rev.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant='outline' className='text-[10px] font-normal py-0'>
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <ReportDetailDialog report={selectedReport} open={detailOpen} onOpenChange={setDetailOpen} />
    </PageContainer>
  );
}
