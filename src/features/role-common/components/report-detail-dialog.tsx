'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { LaporanItem, StatusLaporan } from '@/lib/mock/unj-fix';
import { toast } from 'sonner';

import { StatusBadge } from './status-badge';

interface ReportDetailDialogProps {
  report: LaporanItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPimpinan?: boolean;
  onUpdateStatus?: (reportId: string, newStatus: StatusLaporan, catatanPimpinan?: string) => void;
}

export default function ReportDetailDialog({
  report,
  open,
  onOpenChange,
  isPimpinan,
  onUpdateStatus
}: ReportDetailDialogProps) {
  const [selectedStatus, setSelectedStatus] = React.useState<StatusLaporan>(
    report?.status ?? 'Diproses'
  );
  const [catatanPimpinan, setCatatanPimpinan] = React.useState(report?.catatanPimpinan || '');
  const [prevReport, setPrevReport] = React.useState(report);

  if (report !== prevReport) {
    setPrevReport(report);
    if (report) {
      setSelectedStatus(report.status);
      setCatatanPimpinan(report.catatanPimpinan || '');
    }
  }

  if (!report) return null;

  const handleApplyDecision = () => {
    if (!onUpdateStatus) return;
    if (selectedStatus === 'Ditolak' && !catatanPimpinan.trim()) {
      toast.error('Mohon cantumkan alasan penolakan pada catatan pimpinan.');
      return;
    }
    onUpdateStatus(report.id, selectedStatus, catatanPimpinan.trim() || undefined);
    onOpenChange(false);
  };

  const getStatusBadge = (status: LaporanItem['status']) => {
    return <StatusBadge status={status} />;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-2xl max-h-[90vh] overflow-y-auto p-6'>
        <DialogHeader className='text-left space-y-1.5 pb-2 border-b'>
          <div className='flex items-center gap-2 flex-wrap'>
            <span className='font-mono text-xs font-semibold text-muted-foreground'>
              {report.id}
            </span>
            {getStatusBadge(report.status)}
            <Badge variant='outline' className='text-xs'>
              {report.kategori}
            </Badge>
            {report.prioritas && (
              <Badge variant='outline' className='text-xs font-normal'>
                Urgensi: {report.prioritas}
              </Badge>
            )}
          </div>
          <DialogTitle className='text-lg font-bold leading-snug'>
            {report.judul}
          </DialogTitle>
          <DialogDescription className='text-xs text-muted-foreground'>
            Dilaporkan pada {report.tanggal} • {report.lokasi}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-3 text-sm'>
          <div className='rounded-lg border bg-muted/30 p-3.5 space-y-1.5'>
            <span className='text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
              Deskripsi Masalah
            </span>
            <p className='text-foreground leading-relaxed text-xs sm:text-sm'>
              {report.deskripsi}
            </p>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs'>
            <div className='rounded-md border p-3 space-y-1'>
              <span className='text-muted-foreground block font-medium'>Lokasi & Ruang</span>
              <p className='font-semibold text-foreground'>{report.gedung} {report.lantai ? `(${report.lantai})` : ''}</p>
              <p className='text-muted-foreground'>{report.ruang}</p>
            </div>
            <div className='rounded-md border p-3 space-y-1'>
              <span className='text-muted-foreground block font-medium'>Pelapor</span>
              <p className='font-semibold text-foreground'>{report.pelaporNama}</p>
              <p className='text-muted-foreground'>{report.pelaporEmail}</p>
            </div>
          </div>

          <div className='rounded-md border p-3 text-xs space-y-1.5'>
            <span className='text-muted-foreground block font-medium'>Teknisi Ditugaskan</span>
            <p className='font-semibold text-foreground'>{report.teknisiNama || 'Belum ditugaskan'}</p>
            {report.catatanTeknisi && (
              <div className='mt-2 rounded-lg bg-muted/60 p-2.5 text-xs'>
                <span className='font-semibold block mb-0.5 text-foreground'>Catatan Pengerjaan Teknisi:</span>
                <span className='text-muted-foreground'>{report.catatanTeknisi}</span>
              </div>
            )}
          </div>

          {/* Dokumentasi Foto Lapangan (Pelapor / Teknisi) */}
          {(report.fotoUrl || report.fotoPengerjaanUrl) && (
            <div className='rounded-xl border bg-muted/20 p-3.5 space-y-2.5'>
              <div className='flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                <Icons.media className='size-3.5 text-primary' />
                <span>Dokumentasi Foto Lapangan</span>
              </div>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                {report.fotoUrl && (
                  <div className='space-y-1.5'>
                    <div className='flex items-center justify-between text-[11px]'>
                      <span className='font-medium text-muted-foreground'>Foto Kendala (Pelapor)</span>
                      <Badge variant='outline' className='text-[10px] font-normal py-0'>
                        Kondisi Awal
                      </Badge>
                    </div>
                    <div className='relative aspect-video rounded-lg overflow-hidden border bg-background shadow-xs'>
                      <Image
                        src={report.fotoUrl}
                        alt='Foto Kendala Pelapor'
                        fill
                        unoptimized
                        className='object-cover'
                      />
                    </div>
                  </div>
                )}
                {report.fotoPengerjaanUrl && (
                  <div className='space-y-1.5'>
                    <div className='flex items-center justify-between text-[11px]'>
                      <span className='font-semibold text-emerald-600 dark:text-emerald-400'>
                        Bukti Perbaikan (Teknisi)
                      </span>
                      <Badge
                        variant='outline'
                        className='text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 py-0'
                      >
                        Terverifikasi
                      </Badge>
                    </div>
                    <div className='relative aspect-video rounded-lg overflow-hidden border border-emerald-500/30 bg-background shadow-xs'>
                      <Image
                        src={report.fotoPengerjaanUrl}
                        alt='Bukti Pengerjaan Teknisi'
                        fill
                        unoptimized
                        className='object-cover'
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Catatan Pimpinan (jika sudah ada sebelumnya) */}
          {report.catatanPimpinan && !isPimpinan && (
            <div className='rounded-md border bg-muted/30 p-3 text-xs space-y-1.5'>
              <div className='flex items-center gap-1.5 font-medium text-foreground'>
                <Icons.shieldCheck className='size-3.5 text-primary' />
                <span>Instruksi / Catatan Pimpinan:</span>
              </div>
              <p className='text-muted-foreground leading-relaxed'>{report.catatanPimpinan}</p>
            </div>
          )}

          {/* Feedback Pelapor */}
          {report.feedback && (
            <div className='rounded-md border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 text-xs space-y-1.5'>
              <div className='flex items-center justify-between'>
                <span className='font-semibold text-emerald-700 dark:text-emerald-400'>
                  Feedback dari Pelapor
                </span>
                <div className='flex items-center gap-1 text-amber-500 font-bold'>
                  <span>{'★'.repeat(report.feedback.rating)}</span>
                  <span className='text-muted-foreground font-normal'>({report.feedback.rating}/5)</span>
                </div>
              </div>
              <p className='italic text-foreground/90'>&ldquo;{report.feedback.komentar}&rdquo;</p>
            </div>
          )}

          {/* PANEL KHUSUS PIMPINAN: Otoritas Keputusan Status Laporan */}
          {isPimpinan && onUpdateStatus && (
            <div className='rounded-xl border bg-muted/20 p-4 space-y-3.5 mt-2'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <div className='p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20'>
                    <Icons.shieldCheck className='size-4' />
                  </div>
                  <div>
                    <h4 className='text-sm font-semibold text-foreground flex items-center gap-1.5'>
                      Menu Khusus Pimpinan
                      <Badge variant='outline' className='text-[10px] px-1.5 py-0 font-normal'>
                        Otoritas Eksekutif
                      </Badge>
                    </h4>
                    <p className='text-[11px] text-muted-foreground'>
                      Ubah status pelaporan fasilitas & berikan arahan tindak lanjut
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Decision Buttons */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-medium text-foreground'>
                  Tetapkan Keputusan Pimpinan:
                </Label>
                <div className='grid grid-cols-1 sm:grid-cols-3 gap-2'>
                  <Button
                    type='button'
                    size='sm'
                    variant={selectedStatus === 'Selesai' ? 'default' : 'outline'}
                    className='h-8.5 text-xs font-medium justify-center'
                    onClick={() => setSelectedStatus('Selesai')}
                  >
                    <Icons.check className='mr-1.5 size-3.5' />
                    Setujui (ACC → Selesai)
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant={selectedStatus === 'Dalam Perbaikan' ? 'default' : 'outline'}
                    className='h-8.5 text-xs font-medium justify-center'
                    onClick={() => setSelectedStatus('Dalam Perbaikan')}
                  >
                    <Icons.refresh className='mr-1.5 size-3.5' />
                    Revisi (Dalam Perbaikan)
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant={selectedStatus === 'Ditolak' ? 'destructive' : 'outline'}
                    className='h-8.5 text-xs font-medium justify-center'
                    onClick={() => setSelectedStatus('Ditolak')}
                  >
                    <Icons.close className='mr-1.5 size-3.5' />
                    Ditolak
                  </Button>
                </div>
              </div>

              {/* Catatan Keputusan / Arahan Pimpinan */}
              <div className='space-y-1.5'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='catatan-pimpinan' className='text-xs font-medium text-foreground'>
                    Catatan & Arahan Pimpinan:
                  </Label>
                  {selectedStatus === 'Ditolak' ? (
                    <span className='text-[11px] font-medium text-destructive'>
                      *Wajib diisi bila ditolak
                    </span>
                  ) : (
                    <span className='text-[11px] text-muted-foreground'>
                      Opsional
                    </span>
                  )}
                </div>
                <Textarea
                  id='catatan-pimpinan'
                  placeholder={
                    selectedStatus === 'Ditolak'
                      ? 'Tuliskan alasan penolakan laporan ini secara jelas...'
                      : selectedStatus === 'Selesai'
                      ? 'Catatan verifikasi penyelesaian atau evaluasi sarpras...'
                      : 'Instruksi / arahan khusus bagi teknisi Sarpras FT UNJ...'
                  }
                  value={catatanPimpinan}
                  onChange={(e) => setCatatanPimpinan(e.target.value)}
                  className='text-xs min-h-[72px] bg-background'
                />
              </div>

              {/* Terapkan Button */}
              <div className='pt-1 flex justify-end'>
                <Button
                  type='button'
                  size='sm'
                  onClick={handleApplyDecision}
                  className='h-8.5 text-xs font-medium'
                >
                  <Icons.check className='mr-1.5 size-3.5' />
                  Simpan Keputusan Pimpinan
                </Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className='sm:justify-between flex-row items-center gap-2'>
          <span className='text-[11px] text-muted-foreground'>
            {isPimpinan ? 'Hak Akses: Portal Pimpinan UNJ' : ''}
          </span>
          <Button variant='outline' size='sm' onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
