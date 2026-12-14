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
import ReportDetailDialog from '@/features/role-common/components/report-detail-dialog';
import { StatusBadge } from '@/features/role-common/components/status-badge';

function renderStatusBadge(status: LaporanItem['status']) {
  return <StatusBadge status={status} />;
}

export default function PelaporDashboardPage() {
  const [selectedReport, setSelectedReport] = React.useState<LaporanItem | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [myReports, setMyReports] = React.useState<LaporanItem[]>([]);
  const [user, setUser] = React.useState<{
    nama: string;
    email: string;
    nomor_identitas?: string;
    nama_prodi?: string;
    nama_pt?: string;
  } | null>(null);

  React.useEffect(() => {
    fetch('/api/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((res) => {
        if (res && res.status === 'success' && res.data) {
          setUser(res.data);
        }
      })
      .catch(() => {});

    fetchLaporanList({ mine: true })
      .then((list) => {
        if (list.length > 0) {
          setMyReports(list);
        } else {
          return fetchLaporanList().then((all) => setMyReports(all.slice(0, 5)));
        }
      })
      .catch(() => {});
  }, []);

  const total = myReports.length;
  const diproses = myReports.filter((l) => {
    const st = normalizeReportStatus(l.status);
    return st === 'DITUGASKAN' || st === 'DALAM_PERBAIKAN' || st === 'MENUNGGU_PERSETUJUAN';
  }).length;
  const selesai = myReports.filter((l) => normalizeReportStatus(l.status) === 'SELESAI').length;

  const handleRowClick = (item: LaporanItem) => {
    setSelectedReport(item);
    setDetailOpen(true);
  };

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        {/* Welcome Header */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>
              {user?.nama ? `Selamat Datang, ${user.nama}` : 'Dashboard Pelapor'}
            </h2>
            <p className='text-muted-foreground text-sm'>
              {user?.nama_prodi
                ? `${user.nama_prodi} • ${user.nama_pt || 'Universitas Negeri Jakarta'}`
                : 'Pantau status penanganan laporan kendala fasilitas kampus UNJ yang Anda ajukan.'}
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button render={<Link href='/pelapor/buat-laporan' aria-label='Buat Laporan Baru' />} size='sm'>
              <Icons.add className='mr-1.5 size-4' />
              Buat Laporan Baru
            </Button>
          </div>
        </div>

        {/* 3 Summary Cards per Spec */}
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
          <Card>
            <CardHeader>
              <CardDescription>Laporan Saya</CardDescription>
              <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                {total}
              </CardTitle>
              <CardAction>
                <Badge variant='outline'>Total Diajukan</Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className='text-xs text-muted-foreground'>
              Seluruh laporan yang pernah Anda kirimkan
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Sedang Diproses</CardDescription>
              <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                {diproses}
              </CardTitle>
              <CardAction>
                <Badge variant='outline'>
                  Pengerjaan
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className='text-xs text-muted-foreground'>
              Teknisi Sarpras FT UNJ sedang menangani di lokasi
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardDescription>Telah Selesai</CardDescription>
              <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                {selesai}
              </CardTitle>
              <CardAction>
                <Badge variant='default'>
                  <Icons.check />
                  Selesai
                </Badge>
              </CardAction>
            </CardHeader>
            <CardFooter className='text-xs text-muted-foreground'>
              Kendala telah berhasil dituntaskan
            </CardFooter>
          </Card>
        </div>

        {/* Tabel Laporan Terbaru Saya */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle className='text-base font-semibold'>Laporan Terbaru Saya</CardTitle>
                <CardDescription className='text-xs'>
                  Daftar laporan fasilitas kampus yang diajukan dengan akun Anda.
                </CardDescription>
              </div>
              <Button variant='ghost' size='sm' render={<Link href='/pelapor/riwayat' aria-label='Lihat Semua Riwayat' />}>
                Lihat Semua Riwayat
                <Icons.chevronRight className='ml-1 size-3.5' />
              </Button>
            </div>
          </CardHeader>
          <CardContent className='p-0 overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-[130px]'>ID Laporan</TableHead>
                  <TableHead>Judul Masalah</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Lokasi</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className='w-[172px] text-center'>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myReports.map((item) => (
                  <TableRow
                    key={item.id}
                    onClick={() => handleRowClick(item)}
                    className='cursor-pointer hover:bg-muted/50 transition-colors'
                  >
                    <TableCell className='font-mono text-xs font-semibold'>
                      {item.id}
                    </TableCell>
                    <TableCell className='font-medium max-w-[260px] truncate'>
                      {item.judul}
                    </TableCell>
                    <TableCell>
                      <Badge variant='outline' className='text-xs font-normal'>
                        {item.kategori}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-xs text-muted-foreground'>
                      {item.lokasi}
                    </TableCell>
                    <TableCell className='text-xs text-muted-foreground whitespace-nowrap'>
                      {item.tanggal}
                    </TableCell>
                    <TableCell className='text-center'>
                      {renderStatusBadge(item.status)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className='border-t py-3 text-xs text-muted-foreground flex justify-between items-center'>
            <span>Menampilkan laporan terbaru yang Anda laporkan</span>
            <span className='italic'>Klik baris untuk melihat detail progres</span>
          </CardFooter>
        </Card>
      </div>

      <ReportDetailDialog
        report={selectedReport}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </PageContainer>
  );
}
