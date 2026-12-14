'use client';

import * as React from 'react';
import { motion } from 'motion/react';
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
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Icons } from '@/components/icons';
import {
  LaporanItem,
  StatusLaporan,
  DAFTAR_GEDUNG,
  DAFTAR_KATEGORI
} from '@/lib/mock/unj-fix';
import {
  REPORT_STATUS_OPTIONS,
  getReportStatusLabel,
  normalizeReportStatus
} from '@/lib/constants/report-status';
import { fetchLaporanList, updateLaporanApi } from '@/lib/laporan-client';
import ReportDetailDialog from '@/features/role-common/components/report-detail-dialog';
import { StatusBadge } from '@/features/role-common/components/status-badge';
import { toast } from 'sonner';

const ITEMS_PER_PAGE = 8;

function renderPrioritasBadge(prioritas?: string) {
  return (
    <Badge variant='outline' className='text-xs font-normal'>
      {prioritas || 'Normal'}
    </Badge>
  );
}

const handlePrint = () => {
  window.print();
};

export default function PimpinanLaporanPage() {
  const [reports, setReports] = React.useState<LaporanItem[]>([]);

  React.useEffect(() => {
    fetchLaporanList()
      .then((list) => setReports(list))
      .catch(() => {});
  }, []);

  // Filters
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [gedungFilter, setGedungFilter] = React.useState<string>('ALL');
  const [kategoriFilter, setKategoriFilter] = React.useState<string>('ALL');
  const [prioritasFilter, setPrioritasFilter] = React.useState<string>('ALL');
  const [currentPage, setCurrentPage] = React.useState(1);

  // Detail Modal
  const [selectedReport, setSelectedReport] = React.useState<LaporanItem | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);

  // Filtered reports
  const filteredReports = React.useMemo(() => {
    return reports.filter((item) => {
      const matchSearch =
        item.judul.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.lokasi.toLowerCase().includes(search.toLowerCase()) ||
        item.pelaporNama.toLowerCase().includes(search.toLowerCase()) ||
        item.teknisiNama.toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === 'ALL' || normalizeReportStatus(item.status) === statusFilter;
      const matchGedung = gedungFilter === 'ALL' || item.gedung === gedungFilter;
      const matchKategori = kategoriFilter === 'ALL' || item.kategori === kategoriFilter;
      const matchPrioritas =
        prioritasFilter === 'ALL' || item.prioritas === prioritasFilter;

      return matchSearch && matchStatus && matchGedung && matchKategori && matchPrioritas;
    });
  }, [reports, search, statusFilter, gedungFilter, kategoriFilter, prioritasFilter]);

  // Reset pagination on filter change during render
  const filterKey = `${search}-${statusFilter}-${gedungFilter}-${kategoriFilter}-${prioritasFilter}`;
  const [prevFilterKey, setPrevFilterKey] = React.useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setCurrentPage(1);
  }

  // Summary Metrics (Executive Stats — 6 Status Resmi)
  const totalCount = reports.length;
  const menungguVerifikasiCount = reports.filter(
    (r) => normalizeReportStatus(r.status) === 'MENUNGGU_VERIFIKASI'
  ).length;
  const ditugaskanCount = reports.filter(
    (r) => normalizeReportStatus(r.status) === 'DITUGASKAN'
  ).length;
  const dalamPerbaikanCount = reports.filter(
    (r) => normalizeReportStatus(r.status) === 'DALAM_PERBAIKAN'
  ).length;
  const menungguPersetujuanCount = reports.filter(
    (r) => normalizeReportStatus(r.status) === 'MENUNGGU_PERSETUJUAN'
  ).length;
  const selesaiCount = reports.filter((r) => normalizeReportStatus(r.status) === 'SELESAI').length;
  const ditolakCount = reports.filter((r) => normalizeReportStatus(r.status) === 'DITOLAK').length;
  const menungguCount = menungguVerifikasiCount;
  const diprosesCount = ditugaskanCount + dalamPerbaikanCount + menungguPersetujuanCount;
  const selesaiPercentage = Math.round((selesaiCount / (totalCount || 1)) * 100);

  const countByStatus: Record<StatusLaporan, number> = {
    MENUNGGU_VERIFIKASI: menungguVerifikasiCount,
    DITUGASKAN: ditugaskanCount,
    DALAM_PERBAIKAN: dalamPerbaikanCount,
    MENUNGGU_PERSETUJUAN: menungguPersetujuanCount,
    SELESAI: selesaiCount,
    DITOLAK: ditolakCount
  };

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredReports.length / ITEMS_PER_PAGE));
  const paginatedReports = React.useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredReports.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredReports, currentPage]);

  const handleRowClick = (item: LaporanItem) => {
    setSelectedReport(item);
    setDetailOpen(true);
  };

  // Pimpinan Status Decision Handler (Persisted to Supabase PostgreSQL)
  const handleUpdateStatusPimpinan = async (
    reportId: string,
    newStatus: StatusLaporan,
    catatanPimpinan?: string
  ) => {
    try {
      const updated = await updateLaporanApi(reportId, {
        status: newStatus,
        catatanPimpinan
      });
      setReports((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSelectedReport((prev) => (prev && prev.id === updated.id ? updated : prev));
      toast.success(
        `Status laporan ${reportId} berhasil diubah menjadi "${getReportStatusLabel(newStatus)}" dan disimpan ke database.`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status laporan.');
    }
  };

  const handleQuickStatusChange = (
    e: React.MouseEvent,
    report: LaporanItem,
    newStatus: StatusLaporan
  ) => {
    e.stopPropagation();
    handleUpdateStatusPimpinan(report.id, newStatus);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setGedungFilter('ALL');
    setKategoriFilter('ALL');
    setPrioritasFilter('ALL');
    toast.info('Filter pencarian telah direset');
  };

  const isFiltered =
    search !== '' ||
    statusFilter !== 'ALL' ||
    gedungFilter !== 'ALL' ||
    kategoriFilter !== 'ALL' ||
    prioritasFilter !== 'ALL';

  // Export to CSV
  const handleExportCSV = () => {
    try {
      const headers = [
        'ID Laporan',
        'Judul',
        'Kategori',
        'Gedung',
        'Ruang',
        'Pelapor',
        'Email Pelapor',
        'Teknisi',
        'Urgensi',
        'Status',
        'Tanggal Laporan',
        'Catatan Pengerjaan',
        'Catatan Pimpinan'
      ];

      const csvRows = [headers.join(',')];

      filteredReports.forEach((r) => {
        const row = [
          `"${r.id}"`,
          `"${r.judul.replace(/"/g, '""')}"`,
          `"${r.kategori}"`,
          `"${r.gedung}"`,
          `"${r.ruang}"`,
          `"${r.pelaporNama.replace(/"/g, '""')}"`,
          `"${r.pelaporEmail}"`,
          `"${r.teknisiNama || 'Belum ditugaskan'}"`,
          `"${r.prioritas || '-'}"`,
          `"${r.status}"`,
          `"${r.tanggal}"`,
          `"${(r.catatanTeknisi || '-').replace(/"/g, '""')}"`,
          `"${(r.catatanPimpinan || '-').replace(/"/g, '""')}"`
        ];
        csvRows.push(row.join(','));
      });

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.setAttribute('download', `rekap-laporan-fasilitas-unj-${dateStr}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Berhasil mengekspor ${filteredReports.length} laporan fasilitas`);
    } catch {
      toast.error('Gagal mengekspor data');
    }
  };

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6 pb-12 print:space-y-4 min-w-0 w-full max-w-full'>
        {/* Header Section */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0 w-full'>
          <div className='min-w-0'>
            <div className='flex items-center gap-2 flex-wrap'>
              <h2 className='text-2xl font-bold tracking-tight'>Laporan Fasilitas Kampus</h2>
              <Badge variant='secondary' className='text-xs'>
                Portal Pimpinan
              </Badge>
            </div>
            <p className='text-muted-foreground text-sm mt-0.5'>
              Rekapitulasi eksekutif, audit sarana prasarana, serta wewenang penetapan status laporan UNJ FIX.
            </p>
          </div>
          <div className='flex items-center gap-2 flex-wrap shrink-0 print:hidden'>
            <Button
              variant='outline'
              size='sm'
              onClick={handlePrint}
              aria-label='Cetak Dokumen'
            >
              <Icons.printer className='mr-1.5 size-4' />
              Cetak
            </Button>
            <Button
              variant='outline'
              size='sm'
              onClick={handleExportCSV}
              aria-label='Ekspor CSV'
            >
              <Icons.download className='mr-1.5 size-4' />
              Ekspor CSV
            </Button>
          </div>
        </div>

        {/* 5 Executive Metric Cards */}
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 print:hidden min-w-0 w-full'>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className='min-w-0'
          >
            <Card className='h-full'>
              <CardHeader className='pb-2'>
                <CardDescription>Total Laporan Masuk</CardDescription>
                <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                  {totalCount}
                </CardTitle>
                <CardAction>
                  <Badge variant='outline'>
                    <Icons.product className='mr-1 size-3' />
                    Akumulasi
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className='text-xs text-muted-foreground'>
                Seluruh pelaporan sarpras UNJ
              </CardFooter>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className='min-w-0'
          >
            <Card className='h-full'>
              <CardHeader className='pb-2'>
                <CardDescription>Menunggu Disposisi</CardDescription>
                <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                  {menungguCount}
                </CardTitle>
                <CardAction>
                  <Badge variant='secondary'>Antrean</Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className='text-xs text-muted-foreground'>
                Antrean verifikasi teknisi lapangan
              </CardFooter>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className='min-w-0'
          >
            <Card className='h-full'>
              <CardHeader className='pb-2'>
                <CardDescription>Sedang Diproses</CardDescription>
                <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                  {diprosesCount}
                </CardTitle>
                <CardAction>
                  <Badge variant='outline'>Diproses</Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className='text-xs text-muted-foreground'>
                Dalam perbaikan fisik teknisi Sarpras FT UNJ
              </CardFooter>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className='min-w-0'
          >
            <Card className='h-full'>
              <CardHeader className='pb-2'>
                <CardDescription>Tuntas / Selesai</CardDescription>
                <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                  {selesaiCount}
                </CardTitle>
                <CardAction>
                  <Badge variant='default'>
                    <Icons.check className='mr-1 size-3' />
                    {selesaiPercentage}%
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className='text-xs text-muted-foreground'>
                Fasilitas telah normal kembali
              </CardFooter>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className='min-w-0'
          >
            <Card className='h-full'>
              <CardHeader className='pb-2'>
                <CardDescription>Laporan Ditolak</CardDescription>
                <CardTitle className='text-2xl font-bold tabular-nums sm:text-3xl'>
                  {ditolakCount}
                </CardTitle>
                <CardAction>
                  <Badge variant='outline'>
                    <Icons.close className='mr-1 size-3' />
                    Ditolak
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className='text-xs text-muted-foreground'>
                Tidak memenuhi kriteria sarpras
              </CardFooter>
            </Card>
          </motion.div>
        </div>

        {/* Filter and Table Card */}
        <Card className='shadow-xs min-w-0 w-full overflow-hidden'>
          {/* Filter Toolbar */}
          <div className='p-4 border-b space-y-3.5 print:hidden bg-card'>
            {/* Top Toolbar: Search Bar + Status Buttons */}
            <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3'>
              {/* Search Bar */}
              <div className='relative flex-1 max-w-md'>
                <Icons.search className='absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
                <Input
                  placeholder='Cari ID, masalah, gedung, pelapor, atau teknisi...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className='pl-8.5 h-8.5 text-xs w-full'
                />
              </div>

              {/* Status Filter Chips */}
              <div className='flex items-center gap-1.5 flex-wrap'>
                <Button
                  size='sm'
                  variant={statusFilter === 'ALL' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('ALL')}
                  className='h-8 text-xs px-3'
                >
                  Semua ({totalCount})
                </Button>
                {REPORT_STATUS_OPTIONS.map((opt) => (
                  <Button
                    key={opt.value}
                    size='sm'
                    variant={statusFilter === opt.value ? 'default' : 'outline'}
                    onClick={() => setStatusFilter(opt.value)}
                    className='h-8 text-xs px-3'
                  >
                    {opt.label} ({countByStatus[opt.value]})
                  </Button>
                ))}
              </div>
            </div>

            {/* Bottom Toolbar: Dropdown Filters (Gedung, Kategori, Urgensi) + Reset */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-0.5'>
              <div>
                <NativeSelect
                  value={gedungFilter}
                  onChange={(e) => setGedungFilter(e.target.value)}
                  className='h-8.5 text-xs w-full bg-background'
                >
                  <NativeSelectOption value='ALL'>Semua Gedung Kampus</NativeSelectOption>
                  {DAFTAR_GEDUNG.map((g) => (
                    <NativeSelectOption key={g} value={g}>
                      {g}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div>
                <NativeSelect
                  value={kategoriFilter}
                  onChange={(e) => setKategoriFilter(e.target.value)}
                  className='h-8.5 text-xs w-full bg-background'
                >
                  <NativeSelectOption value='ALL'>Semua Kategori Fasilitas</NativeSelectOption>
                  {DAFTAR_KATEGORI.map((k) => (
                    <NativeSelectOption key={k} value={k}>
                      {k}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div>
                <NativeSelect
                  value={prioritasFilter}
                  onChange={(e) => setPrioritasFilter(e.target.value)}
                  className='h-8.5 text-xs w-full bg-background'
                >
                  <NativeSelectOption value='ALL'>Semua Tingkat Urgensi</NativeSelectOption>
                  <NativeSelectOption value='Darurat'>Darurat (Prioritas Utama)</NativeSelectOption>
                  <NativeSelectOption value='Tinggi'>Tinggi</NativeSelectOption>
                  <NativeSelectOption value='Sedang'>Sedang</NativeSelectOption>
                  <NativeSelectOption value='Rendah'>Rendah</NativeSelectOption>
                </NativeSelect>
              </div>

              <div className='flex items-center gap-2'>
                {isFiltered && (
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={handleResetFilters}
                    className='h-8.5 text-xs border-dashed text-muted-foreground hover:text-foreground w-full sm:w-auto'
                  >
                    <Icons.close className='mr-1.5 size-3.5' />
                    Reset Filter
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Table Container - with horizontal scroll isolation */}
          <CardContent className='p-0 min-w-0 w-full'>
            <Table>
              <TableHeader>
                <TableRow className='bg-muted/40 hover:bg-muted/40'>
                  <TableHead className='w-[110px] font-semibold text-xs'>ID Laporan</TableHead>
                  <TableHead className='min-w-[200px] font-semibold text-xs'>Kendala & Fasilitas</TableHead>
                  <TableHead className='min-w-[160px] font-semibold text-xs'>Lokasi Kampus</TableHead>
                  <TableHead className='min-w-[150px] font-semibold text-xs'>Pelapor</TableHead>
                  <TableHead className='min-w-[140px] font-semibold text-xs'>Teknisi Sarpras FT UNJ</TableHead>
                  <TableHead className='w-[100px] font-semibold text-xs'>Urgensi</TableHead>
                  <TableHead className='w-[100px] font-semibold text-xs'>Tanggal</TableHead>
                  <TableHead className='w-[172px] font-semibold text-xs text-center'>Status</TableHead>
                  <TableHead className='text-right font-semibold text-xs w-[140px] print:hidden'>
                    Aksi Pimpinan
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedReports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className='h-36 text-center text-sm text-muted-foreground'>
                      <div className='flex flex-col items-center justify-center space-y-2 py-6'>
                        <Icons.search className='size-8 text-muted-foreground/60' />
                        <p className='font-medium text-foreground'>Tidak ada laporan yang sesuai kriteria filter.</p>
                        <p className='text-xs text-muted-foreground'>
                          Coba sesuaikan kata kunci pencarian atau reset filter di atas.
                        </p>
                        {isFiltered && (
                          <Button size='sm' variant='outline' onClick={handleResetFilters} className='text-xs mt-2'>
                            Reset Filter
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedReports.map((item) => (
                    <TableRow
                      key={item.id}
                      onClick={() => handleRowClick(item)}
                      className='cursor-pointer hover:bg-muted/50 transition-colors'
                    >
                      <TableCell className='font-mono text-xs font-semibold'>
                        {item.id}
                      </TableCell>
                      <TableCell>
                        <div className='space-y-0.5'>
                          <p className='font-medium text-xs sm:text-sm text-foreground line-clamp-1'>{item.judul}</p>
                          <Badge variant='outline' className='text-[10px] font-normal py-0 text-muted-foreground'>
                            {item.kategori}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-xs'>
                          <p className='font-medium text-foreground'>{item.gedung}</p>
                          <p className='text-muted-foreground text-[11px] line-clamp-1'>{item.ruang}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='text-xs'>
                          <p className='font-medium text-foreground'>{item.pelaporNama}</p>
                          <p className='text-muted-foreground text-[11px] truncate max-w-[130px]'>
                            {item.pelaporEmail}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.teknisiNama ? (
                          <span className='text-xs font-medium text-foreground'>
                            {item.teknisiNama}
                          </span>
                        ) : (
                          <span className='text-xs text-muted-foreground italic'>
                            Belum Ditugaskan
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{renderPrioritasBadge(item.prioritas)}</TableCell>
                      <TableCell className='text-xs text-muted-foreground tabular-nums whitespace-nowrap'>
                        {item.tanggal}
                      </TableCell>
                      <TableCell className='text-center'>
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell className='text-right print:hidden' onClick={(e) => e.stopPropagation()}>
                        <div className='flex items-center justify-end gap-1.5'>
                          <Button
                            variant='outline'
                            size='sm'
                            className='h-7.5 text-xs px-2.5'
                            onClick={() => handleRowClick(item)}
                          >
                            Detail
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  variant='ghost'
                                  size='icon-sm'
                                  className='h-7.5 w-7.5 text-muted-foreground hover:text-foreground'
                                  aria-label='Menu Aksi Pimpinan'
                                />
                              }
                            >
                              <Icons.ellipsis className='size-4' />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='end' className='w-48'>
                              <DropdownMenuLabel className='text-[11px] font-semibold text-primary flex items-center gap-1.5'>
                                <Icons.shieldCheck className='size-3.5' />
                                Otoritas Pimpinan
                              </DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleRowClick(item)}>
                                <Icons.eye className='mr-1.5 size-3.5' />
                                Buka & Putuskan
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuLabel className='text-[10px] text-muted-foreground uppercase tracking-wider font-semibold'>
                                Ubah Status Cepat
                              </DropdownMenuLabel>
                              <DropdownMenuItem
                                onClick={(e) => handleQuickStatusChange(e, item, 'SELESAI')}
                                disabled={normalizeReportStatus(item.status) !== 'MENUNGGU_PERSETUJUAN'}
                              >
                                <Icons.check className='mr-1.5 size-3.5' />
                                Setujui / ACC → Selesai
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleRowClick(item)}
                                disabled={normalizeReportStatus(item.status) !== 'MENUNGGU_PERSETUJUAN'}
                              >
                                <Icons.refresh className='mr-1.5 size-3.5' />
                                Minta Revisi (Isi Alasan)
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant='destructive'
                                onClick={() => handleRowClick(item)}
                                disabled={normalizeReportStatus(item.status) !== 'MENUNGGU_PERSETUJUAN'}
                              >
                                <Icons.close className='mr-1.5 size-3.5' />
                                Tolak Permanen (Isi Alasan)
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>

          {/* Footer & Pagination */}
          <CardFooter className='border-t py-3 text-xs text-muted-foreground flex flex-col sm:flex-row justify-between items-center gap-3 print:hidden bg-card'>
            <div>
              Menampilkan{' '}
              <span className='font-semibold text-foreground'>
                {filteredReports.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              </span>{' '}
              sampai{' '}
              <span className='font-semibold text-foreground'>
                {Math.min(currentPage * ITEMS_PER_PAGE, filteredReports.length)}
              </span>{' '}
              dari{' '}
              <span className='font-semibold text-foreground'>{filteredReports.length}</span> laporan
              {isFiltered && ` (difilter dari ${reports.length} total)`}
            </div>

            <div className='flex items-center gap-1.5'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className='h-7 px-2.5 text-xs'
              >
                <Icons.chevronLeft className='size-3.5 mr-1' />
                Sebelumnya
              </Button>
              <span className='px-2 text-xs tabular-nums font-medium text-foreground'>
                Hal. {currentPage} / {totalPages}
              </span>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className='h-7 px-2.5 text-xs'
              >
                Berikutnya
                <Icons.chevronRight className='size-3.5 ml-1' />
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Detail Dialog */}
      <ReportDetailDialog
        report={selectedReport}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        isPimpinan={true}
        onUpdateStatus={handleUpdateStatusPimpinan}
      />
    </PageContainer>
  );
}
