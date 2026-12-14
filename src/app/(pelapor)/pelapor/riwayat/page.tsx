'use client';

import * as React from 'react';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Icons } from '@/components/icons';
import { LaporanItem, StatusLaporan } from '@/lib/mock/unj-fix';
import { fetchLaporanList } from '@/lib/laporan-client';
import { StatusBadge } from '@/features/role-common/components/status-badge';

function renderStatusBadge(status: StatusLaporan) {
  return <StatusBadge status={status} />;
}

function handleOpenDetailInNewTab(id: string) {
  if (typeof window !== 'undefined') {
    window.open(`/pelapor/riwayat/${id}`, '_blank', 'noopener,noreferrer');
  }
}

export default function RiwayatLaporanPage() {
  const [reports, setReports] = React.useState<LaporanItem[]>([]);

  React.useEffect(() => {
    fetchLaporanList({ mine: true })
      .then((list) => {
        if (list.length > 0) {
          setReports(list);
        } else {
          return fetchLaporanList().then((all) => setReports(all));
        }
      })
      .catch(() => {});
  }, []);

  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');

  // Filtered reports
  const filteredReports = React.useMemo(() => {
    return reports.filter((item) => {
      const matchSearch =
        item.judul.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.lokasi.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [reports, search, statusFilter]);

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        {/* Header Section */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Riwayat Laporan</h2>
            <p className='text-muted-foreground text-sm'>
              Daftar seluruh laporan sarana prasarana yang pernah Anda ajukan ke Subbagian Umum & Sarana Prasarana FT UNJ.
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              render={<Link href='/pelapor/feedback' aria-label='Feedback Layanan' />}
              size='sm'
            >
              <Icons.star className='mr-1.5 size-4 text-amber-500' />
              Feedback Layanan
            </Button>
            <Button render={<Link href='/pelapor/buat-laporan' aria-label='Buat Laporan Baru' />} size='sm'>
              <Icons.add className='mr-1.5 size-4' />
              Buat Laporan Baru
            </Button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <Card>
          <CardHeader className='pb-3'>
            <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3'>
              {/* Search Bar */}
              <div className='relative flex-1 max-w-sm'>
                <Icons.search className='absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
                <Input
                  placeholder='Cari ID, judul, atau lokasi...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className='pl-8.5 h-8 text-xs'
                />
              </div>

              {/* Status Filter Chips */}
              <div className='flex items-center gap-1.5 flex-wrap'>
                <Button
                  size='sm'
                  variant={statusFilter === 'ALL' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('ALL')}
                  className='h-7 text-xs px-2.5'
                >
                  Semua
                </Button>
                <Button
                  size='sm'
                  variant={statusFilter === 'Menunggu' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('Menunggu')}
                  className='h-7 text-xs px-2.5'
                >
                  Menunggu
                </Button>
                <Button
                  size='sm'
                  variant={statusFilter === 'Diproses' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('Diproses')}
                  className='h-7 text-xs px-2.5'
                >
                  Diproses
                </Button>
                <Button
                  size='sm'
                  variant={statusFilter === 'Selesai' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('Selesai')}
                  className='h-7 text-xs px-2.5'
                >
                  Selesai
                </Button>
              </div>
            </div>
          </CardHeader>

          {/* Table */}
          <CardContent className='p-0 overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-[130px]'>ID Laporan</TableHead>
                  <TableHead>Judul Masalah</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Lokasi / Gedung</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className='w-[172px] text-center'>Status</TableHead>
                  <TableHead className='w-[80px] text-right'>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className='h-24 text-center text-sm text-muted-foreground'>
                      Tidak ada laporan yang sesuai dengan filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReports.map((item) => (
                    <TableRow
                      key={item.id}
                      onClick={() => handleOpenDetailInNewTab(item.id)}
                      className='cursor-pointer hover:bg-muted/50 transition-colors group'
                      title='Klik untuk membuka detail lengkap di tab baru'
                    >
                      <TableCell className='font-mono text-xs font-semibold'>
                        <a
                          href={`/pelapor/riwayat/${item.id}`}
                          target='_blank'
                          rel='noopener noreferrer'
                          onClick={(e) => e.stopPropagation()}
                          className='inline-flex items-center gap-1.5 text-foreground hover:text-primary transition-colors hover:underline group-hover:text-primary'
                          title='Buka tiket di tab baru'
                        >
                          <span>{item.id}</span>
                          <Icons.externalLink className='size-3 text-muted-foreground/60 group-hover:text-primary group-hover:opacity-100 transition-opacity' />
                        </a>
                      </TableCell>
                      <TableCell className='font-medium max-w-[240px] truncate'>
                        <a
                          href={`/pelapor/riwayat/${item.id}`}
                          target='_blank'
                          rel='noopener noreferrer'
                          onClick={(e) => e.stopPropagation()}
                          className='hover:underline hover:text-primary transition-colors'
                          title='Buka tiket di tab baru'
                        >
                          {item.judul}
                        </a>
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
                      <TableCell className='text-center'>{renderStatusBadge(item.status)}</TableCell>
                      <TableCell className='text-right'>
                        <Button
                          variant='ghost'
                          size='sm'
                          render={
                            <a
                              href={`/pelapor/riwayat/${item.id}`}
                              target='_blank'
                              rel='noopener noreferrer'
                              aria-label={`Buka detail tiket ${item.id} di tab baru`}
                            />
                          }
                          className='h-7 w-7 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10'
                          onClick={(e) => e.stopPropagation()}
                          title='Buka detail di tab baru'
                        >
                          <Icons.externalLink className='size-3.5' />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>

          <CardFooter className='border-t py-3 text-xs text-muted-foreground flex flex-col sm:flex-row justify-between items-center gap-2'>
            <span>Menampilkan {filteredReports.length} dari {reports.length} laporan</span>
            <span className='inline-flex items-center gap-1.5 text-primary/80 font-medium'>
              <Icons.externalLink className='size-3' />
              Klik baris laporan untuk membuka detail lengkap di tab baru
            </span>
          </CardFooter>
        </Card>
      </div>
    </PageContainer>
  );
}
