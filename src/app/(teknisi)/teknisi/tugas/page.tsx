'use client';

import * as React from 'react';
import Image from 'next/image';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Icons } from '@/components/icons';
import { LaporanItem, StatusLaporan } from '@/lib/mock/unj-fix';
import { fetchLaporanList, updateLaporanApi } from '@/lib/laporan-client';
import ReportDetailDialog from '@/features/role-common/components/report-detail-dialog';
import { StatusBadge } from '@/features/role-common/components/status-badge';
import { toast } from 'sonner';

function renderStatusBadge(status: StatusLaporan) {
  return <StatusBadge status={status} />;
}

export default function LaporanDitugaskanPage() {
  const [tasks, setTasks] = React.useState<LaporanItem[]>([]);

  React.useEffect(() => {
    fetchLaporanList()
      .then((list) =>
        setTasks(
          list.filter(
            (l) =>
              l.teknisiNama.includes('Budi Santoso') ||
              l.status === 'Menunggu' ||
              l.status === 'Dalam Perbaikan' ||
              l.status === 'Menunggu Persetujuan' ||
              l.status === 'Selesai'
          )
        )
      )
      .catch(() => {});
  }, []);

  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');

  // Detail dialog
  const [selectedReport, setSelectedReport] = React.useState<LaporanItem | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);

  // Update Status Dialog
  const [updateReport, setUpdateReport] = React.useState<LaporanItem | null>(null);
  const [updateOpen, setUpdateOpen] = React.useState(false);
  const [newStatus, setNewStatus] = React.useState<StatusLaporan>('Diproses');
  const [catatan, setCatatan] = React.useState('');
  const [fotoPengerjaanPreview, setFotoPengerjaanPreview] = React.useState<string | null>(null);
  const [fotoPengerjaanName, setFotoPengerjaanName] = React.useState<string | null>(null);
  const [updating, setUpdating] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      toast.error('Ukuran berkas melebihi batas maksimal 5MB.');
      e.target.value = '';
      return;
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      toast.error(
        'Format berkas tidak diizinkan. Harap unggah foto berekstensi JPG, PNG, atau WebP.'
      );
      e.target.value = '';
      return;
    }

    setFotoPengerjaanName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setFotoPengerjaanPreview(result);
      setNewStatus('Menunggu Persetujuan');
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setFotoPengerjaanPreview(null);
    setFotoPengerjaanName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Filtered tasks
  const filteredTasks = React.useMemo(() => {
    return tasks.filter((item) => {
      const matchSearch =
        item.judul.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.lokasi.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || item.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [tasks, search, statusFilter]);

  const handleRowClick = (item: LaporanItem) => {
    setSelectedReport(item);
    setDetailOpen(true);
  };

  const handleOpenUpdate = (e: React.MouseEvent, item: LaporanItem) => {
    e.stopPropagation();
    setUpdateReport(item);
    setNewStatus(
      item.status === 'Menunggu' || item.status === 'Diproses'
        ? 'Dalam Perbaikan'
        : item.status === 'Selesai'
          ? 'Menunggu Persetujuan'
          : item.status
    );
    setCatatan(item.catatanTeknisi || '');
    setFotoPengerjaanPreview(item.fotoPengerjaanUrl || null);
    setFotoPengerjaanName(item.fotoPengerjaanUrl ? 'Dokumentasi perbaikan terlampir' : null);
    setUpdateOpen(true);
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateReport) return;

    const finalStatus: StatusLaporan = fotoPengerjaanPreview
      ? 'Menunggu Persetujuan'
      : newStatus === 'Selesai'
        ? 'Menunggu Persetujuan'
        : newStatus;

    if (finalStatus === 'Menunggu Persetujuan' && !fotoPengerjaanPreview) {
      toast.error('Harap unggah foto bukti hasil perbaikan sebelum mengajukan persetujuan Pimpinan.');
      return;
    }

    const finalCatatan =
      catatan ||
      (finalStatus === 'Menunggu Persetujuan'
        ? 'Perbaikan telah dilaksanakan dan foto bukti diunggah. Menunggu ACC Pimpinan.'
        : 'Dalam penanganan teknisi di lapangan.');

    setUpdating(true);
    try {
      const updated = await updateLaporanApi(updateReport.id, {
        status: finalStatus,
        catatanTeknisi: finalCatatan,
        fotoPengerjaanUrl: fotoPengerjaanPreview || updateReport.fotoPengerjaanUrl
      });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setUpdateOpen(false);
      toast.success(`Status laporan ${updated.id} berhasil disimpan ke database!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status laporan.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        {/* Header */}
        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Laporan Ditugaskan</h2>
            <p className='text-muted-foreground text-sm'>
              Kelola dan perbarui status penanganan kendala sarana prasarana yang ditugaskan kepada Anda.
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Badge variant='outline' className='text-xs'>
              {tasks.filter((t) => t.status !== 'Selesai').length} Tugas Berjalan
            </Badge>
            <Button
              variant='default'
              size='sm'
              render={<Link href='/teknisi/kanban' aria-label='Papan Progres Kanban' />}
            >
              <Icons.kanban className='mr-1.5 size-4' />
              Papan Progres
            </Button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <Card>
          <CardHeader className='pb-3'>
            <div className='flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3'>
              {/* Search */}
              <div className='relative flex-1 max-w-sm'>
                <Icons.search className='absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
                <Input
                  placeholder='Cari ID, kendala, atau lokasi...'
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
                  variant={statusFilter === 'Dalam Perbaikan' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('Dalam Perbaikan')}
                  className='h-7 text-xs px-2.5'
                >
                  Dalam Perbaikan
                </Button>
                <Button
                  size='sm'
                  variant={statusFilter === 'Menunggu Persetujuan' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('Menunggu Persetujuan')}
                  className='h-7 text-xs px-2.5'
                >
                  Menunggu Persetujuan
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
                  <TableHead>Kendala Sarana</TableHead>
                  <TableHead>Lokasi & Ruang</TableHead>
                  <TableHead>Tanggal Masuk</TableHead>
                  <TableHead className='w-[172px] text-center'>Status Saat Ini</TableHead>
                  <TableHead className='text-right'>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className='h-24 text-center text-sm text-muted-foreground'>
                      Tidak ada tugas yang sesuai dengan kriteria pencarian.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTasks.map((item) => (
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
                      <TableCell className='text-xs text-muted-foreground'>
                        {item.lokasi}
                      </TableCell>
                      <TableCell className='text-xs text-muted-foreground whitespace-nowrap'>
                        {item.tanggal}
                      </TableCell>
                      <TableCell className='text-center'>{renderStatusBadge(item.status)}</TableCell>
                      <TableCell className='text-right' onClick={(e) => e.stopPropagation()}>
                        <Button
                          size='sm'
                          variant='outline'
                          className='h-7 text-xs px-2.5'
                          onClick={(e) => handleOpenUpdate(e, item)}
                        >
                          <Icons.edit className='mr-1 size-3.5' />
                          Update Status
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>

          <CardFooter className='border-t py-3 text-xs text-muted-foreground flex justify-between items-center'>
            <span>Menampilkan {filteredTasks.length} dari {tasks.length} daftar tugas</span>
            <span className='italic'>Klik baris untuk melihat riwayat deskripsi lengkap</span>
          </CardFooter>
        </Card>
      </div>

      {/* Detail Dialog */}
      <ReportDetailDialog
        report={selectedReport}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />

      {/* Update Status Dialog per Spec */}
      <Dialog open={updateOpen} onOpenChange={setUpdateOpen}>
        <DialogContent className='sm:max-w-2xl max-h-[92vh] overflow-y-auto p-6'>
          <form onSubmit={handleSaveStatus}>
            <DialogHeader className='text-left space-y-1.5 pb-3 border-b'>
              <div className='flex items-center gap-2.5'>
                <div className='p-2 rounded-lg bg-primary/10 text-primary border border-primary/20 shrink-0'>
                  <Icons.tools className='size-5' />
                </div>
                <div>
                  <DialogTitle className='text-lg font-bold text-foreground'>
                    Update Status Pengerjaan & Dokumentasi
                  </DialogTitle>
                  <DialogDescription className='text-xs text-muted-foreground'>
                    Perbarui kemajuan penanganan fasilitas lapangan, lampirkan foto bukti perbaikan, dan berikan catatan teknis.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {updateReport && (
              <div className='space-y-4.5 py-4'>
                {/* Summary Card */}
                <div className='rounded-xl border bg-muted/30 p-3.5 space-y-2'>
                  <div className='flex items-center justify-between flex-wrap gap-2'>
                    <span className='font-mono font-bold text-xs text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20'>
                      {updateReport.id}
                    </span>
                    <div className='flex items-center gap-1.5'>
                      <Badge variant='outline' className='text-xs font-normal'>
                        {updateReport.kategori}
                      </Badge>
                      {updateReport.prioritas && (
                        <Badge variant='outline' className='text-xs font-normal'>
                          Prioritas: {updateReport.prioritas}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className='font-semibold text-sm text-foreground'>{updateReport.judul}</p>
                    <p className='text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5'>
                      <Icons.mapPin className='size-3.5 shrink-0 text-muted-foreground' />
                      <span>{updateReport.lokasi} {updateReport.ruang ? `• ${updateReport.ruang}` : ''}</span>
                    </p>
                  </div>
                </div>

                {/* Status Selection (Dalam Perbaikan / Menunggu Persetujuan) */}
                <div className='space-y-1.5 text-left'>
                  <Label htmlFor='statusPilihan' className='text-xs font-semibold text-foreground'>
                    Status Penanganan Baru <span className='text-destructive'>*</span>
                  </Label>
                  <NativeSelect
                    id='statusPilihan'
                    className='w-full text-xs h-9.5'
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as StatusLaporan)}
                  >
                    <NativeSelectOption value='Dalam Perbaikan'>
                      Dalam Perbaikan (Sedang Dikerjakan di Lapangan)
                    </NativeSelectOption>
                    <NativeSelectOption value='Menunggu Persetujuan'>
                      Menunggu Persetujuan (Perbaikan Rampung — Ajukan ACC Pimpinan)
                    </NativeSelectOption>
                  </NativeSelect>
                  <p className='text-[11px] text-muted-foreground'>
                    {newStatus === 'Dalam Perbaikan'
                      ? 'Laporan ditandai sedang dikerjakan aktif di lapangan.'
                      : 'Foto bukti wajib terlampir. Status akhir menjadi Selesai setelah disetujui (ACC) oleh Pimpinan.'}
                  </p>
                </div>

                {/* Upload Foto Bukti Pengerjaan */}
                <div className='space-y-2 text-left'>
                  <div className='flex items-center justify-between'>
                    <Label className='text-xs font-semibold flex items-center gap-1.5 text-foreground'>
                      <Icons.media className='size-4 text-primary' />
                      Foto Bukti / Dokumentasi Pengerjaan
                    </Label>
                    <span className='text-[11px] text-muted-foreground'>
                      JPG, PNG, WebP (Maks. 5 MB)
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='image/jpeg,image/png,image/webp'
                    onChange={handleFileChange}
                    className='hidden'
                    id='fotoPengerjaanInput'
                  />

                  {fotoPengerjaanPreview ? (
                    <div className='relative rounded-xl border border-primary/30 bg-primary/5 p-3 flex flex-col sm:flex-row items-center gap-4'>
                      <div className='relative aspect-video sm:w-44 w-full rounded-lg overflow-hidden border bg-background shrink-0 shadow-xs'>
                        <Image
                          src={fotoPengerjaanPreview}
                          alt='Preview Bukti Pengerjaan'
                          fill
                          unoptimized
                          className='object-cover'
                        />
                      </div>
                      <div className='flex-1 min-w-0 space-y-1.5 text-left w-full'>
                        <div className='flex items-center gap-1.5'>
                          <Badge
                            variant='outline'
                            className='text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 py-0'
                          >
                            <Icons.check className='mr-1 size-3' />
                            Foto Terlampir
                          </Badge>
                        </div>
                        <p className='text-xs font-medium truncate text-foreground'>
                          {fotoPengerjaanName || 'Foto dokumentasi lapangan'}
                        </p>
                        <p className='text-[11px] text-muted-foreground leading-relaxed'>
                          Foto ini akan disimpan sebagai bukti fisik penanganan sarana prasarana.
                        </p>
                        <div className='flex items-center gap-2 pt-1'>
                          <Button
                            type='button'
                            variant='outline'
                            size='sm'
                            className='h-7.5 text-xs px-2.5'
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <Icons.refresh className='mr-1.5 size-3' />
                            Ganti Foto
                          </Button>
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='h-7.5 text-xs px-2 text-destructive hover:text-destructive hover:bg-destructive/10'
                            onClick={handleRemovePhoto}
                          >
                            <Icons.trash className='mr-1 size-3' />
                            Hapus
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type='button'
                      onClick={() => fileInputRef.current?.click()}
                      className='w-full cursor-pointer rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-accent/40 transition-colors p-5 flex flex-col items-center justify-center text-center gap-2 group'
                    >
                      <div className='p-2.5 rounded-full bg-primary/10 text-primary group-hover:scale-105 transition-transform'>
                        <Icons.upload className='size-5' />
                      </div>
                      <div className='space-y-0.5'>
                        <p className='text-xs font-semibold text-foreground'>
                          Klik untuk mengunggah foto bukti perbaikan
                        </p>
                        <p className='text-[11px] text-muted-foreground'>
                          Ambil foto langsung atau pilih berkas bukti perbaikan dari perangkat (Sebelum/Sesudah)
                        </p>
                      </div>
                    </button>
                  )}
                </div>

                {/* Catatan Pengerjaan Teknisi */}
                <div className='space-y-1.5 text-left'>
                  <Label htmlFor='catatanTeknisi' className='text-xs font-semibold text-foreground'>
                    Catatan / Tindakan Perbaikan
                  </Label>
                  <Textarea
                    id='catatanTeknisi'
                    rows={3}
                    placeholder='Contoh: Pembersihan filter indoor, penggantian kapasitor 25uF, dan penambahan gas freon R32 selesai dilakukan. Unit AC sudah kembali dingin normal...'
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    className='text-xs'
                  />
                  <p className='text-[11px] text-muted-foreground flex items-center gap-1'>
                    <Icons.info className='size-3.5 shrink-0 text-muted-foreground' />
                    <span>Catatan dan foto ini akan dapat diakses oleh Pimpinan dan Pelapor.</span>
                  </p>
                </div>
              </div>
            )}

            <DialogFooter className='gap-2 pt-3 border-t'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setUpdateOpen(false)}
                disabled={updating}
              >
                Batal
              </Button>
              <Button type='submit' size='sm' disabled={updating}>
                {updating ? (
                  <>
                    <Icons.spinner className='mr-1.5 size-3.5 animate-spin' />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Icons.check className='mr-1.5 size-3.5' />
                    Simpan Status & Dokumentasi
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
