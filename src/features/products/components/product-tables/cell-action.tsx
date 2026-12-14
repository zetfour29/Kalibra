'use client';

import { AlertModal } from '@/components/modal/alert-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { deleteProductMutation } from '../../api/mutations';
import { productKeys } from '../../api/queries';
import { updateProduct } from '../../api/service';
import type { Product } from '../../api/types';
import type { UrgensiLaporan } from '@/constants/mock-api';
import { TEKNISI_MASTER, type KetersediaanTeknisi } from '@/lib/mock/unj-fix';
import {
  normalizeReportStatus,
  validateStatusTransition
} from '@/lib/constants/report-status';
import { StatusBadge } from '@/features/role-common/components/status-badge';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface CellActionProps {
  data: Product;
}

function getAvailabilityBadgeClass(status: KetersediaanTeknisi): string {
  if (status === 'Tersedia') {
    return 'border-primary/30 bg-accent text-accent-foreground';
  }
  if (status === 'Sedang Bertugas') {
    return 'border-border bg-muted text-foreground';
  }
  return 'border-destructive/30 bg-destructive/10 text-destructive';
}

interface AdminVerifyAssignDialogProps {
  data: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMode?: 'assign' | 'reject';
}

export function AdminVerifyAssignDialog({
  data,
  open,
  onOpenChange,
  initialMode = 'assign'
}: AdminVerifyAssignDialogProps) {
  const [actionMode, setActionMode] = useState<'assign' | 'reject'>(initialMode);
  const [selectedUrgensi, setSelectedUrgensi] = useState<UrgensiLaporan>(
    data.prioritas || 'Sedang'
  );
  const [selectedTeknisiId, setSelectedTeknisiId] = useState<string>(TEKNISI_MASTER[0].id);
  const [alasanPenolakan, setAlasanPenolakan] = useState<string>(data.alasanPenolakan || '');
  const [prevOpen, setPrevOpen] = useState(open);
  const queryClient = useQueryClient();

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setActionMode(initialMode);
      setSelectedUrgensi(data.prioritas || 'Sedang');
      setAlasanPenolakan(data.alasanPenolakan || '');
    }
  }

  const currentStatus = normalizeReportStatus(data.status);
  const isReassign = currentStatus === 'DITUGASKAN';

  const handleConfirmAction = async (e: React.FormEvent) => {
    e.preventDefault();

    if (actionMode === 'reject') {
      const check = validateStatusTransition({
        currentStatus,
        nextStatus: 'DITOLAK',
        actorRole: 'super_admin',
        reason: alasanPenolakan.trim()
      });
      if (!check.valid) {
        toast.error(check.error || 'Penolakan tidak valid.');
        return;
      }
      try {
        const res = await updateProduct(data.id, {
          prioritas: selectedUrgensi,
          status: 'DITOLAK',
          alasanPenolakan: alasanPenolakan.trim()
        });
        if (!res.success) {
          toast.error(res.message);
          return;
        }
        await queryClient.invalidateQueries({ queryKey: productKeys.all });
        onOpenChange(false);
        toast.success(`Laporan "${data.name}" ditolak dan disimpan ke database.`);
      } catch {
        toast.error('Gagal menyimpan penolakan laporan ke database.');
      }
      return;
    }

    const teknisi = TEKNISI_MASTER.find((t) => t.id === selectedTeknisiId);
    if (!teknisi) return;

    if (teknisi.ketersediaan === 'Tidak Tersedia') {
      toast.error(
        `Teknisi ${teknisi.nama} sedang berstatus Tidak Tersedia. Pilih teknisi lain.`
      );
      return;
    }

    const check = validateStatusTransition({
      currentStatus,
      nextStatus: 'DITUGASKAN',
      actorRole: 'super_admin',
      teknisiNama: teknisi.nama,
      reason: isReassign ? alasanPenolakan.trim() : undefined
    });
    if (!check.valid) {
      toast.error(check.error || 'Penugasan teknisi tidak diizinkan untuk status saat ini.');
      return;
    }

    try {
      const res = await updateProduct(data.id, {
        prioritas: selectedUrgensi,
        status: 'DITUGASKAN',
        teknisiNama: teknisi.nama,
        ...(isReassign ? { alasanPenolakan: alasanPenolakan.trim() } : {})
      });
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      onOpenChange(false);
      toast.success(
        isReassign
          ? `Laporan dialihkan (reassign) ke ${teknisi.nama} dengan status Ditugaskan.`
          : `Laporan dikonfirmasi & diteruskan ke ${teknisi.nama} (Status: Ditugaskan).`
      );
    } catch {
      toast.error('Gagal menyimpan penugasan teknisi ke database.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className='sm:max-w-2xl max-h-[92vh] overflow-y-auto p-6'>
          <form onSubmit={handleConfirmAction}>
            <DialogHeader className='text-left space-y-1 pb-3 border-b'>
              <DialogTitle className='text-lg font-bold'>
                Verifikasi, Penugasan Teknisi &amp; Keputusan Laporan
              </DialogTitle>
              <DialogDescription className='text-xs'>
                Validasi tingkat urgensi, tugaskan atau alihkan teknisi berdasarkan ketersediaan,
                atau tolak laporan dengan alasan resmi.
              </DialogDescription>
            </DialogHeader>

            <div className='space-y-4 py-4'>
              {/* Ringkasan Laporan */}
              <div className='rounded-xl border bg-muted/30 p-3.5 space-y-1'>
                <div className='flex items-center justify-between gap-2 flex-wrap'>
                  <Badge variant='outline' className='text-[11px]'>
                    {data.category}
                  </Badge>
                  {data.teknisiNama && (
                    <span className='text-[11px] text-muted-foreground'>
                      Teknisi saat ini: <strong className='text-foreground'>{data.teknisiNama}</strong>
                    </span>
                  )}
                </div>
                <p className='text-sm font-semibold text-foreground'>{data.name}</p>
                <p className='text-xs text-muted-foreground line-clamp-2'>{data.description}</p>
              </div>

              {/* Validasi Tingkat Urgensi */}
              <div className='space-y-1.5 text-left'>
                <Label htmlFor='admin-urgensi' className='text-xs font-semibold'>
                  Validasi Tingkat Urgensi (Final SuperAdmin)
                </Label>
                <NativeSelect
                  id='admin-urgensi'
                  className='w-full text-xs h-9'
                  value={selectedUrgensi}
                  onChange={(e) => setSelectedUrgensi(e.target.value as UrgensiLaporan)}
                >
                  <NativeSelectOption value='Darurat'>
                    Darurat — Membahayakan keselamatan (Target &lt; 2–4 jam)
                  </NativeSelectOption>
                  <NativeSelectOption value='Tinggi'>
                    Tinggi — Menghambat aktivitas perkuliahan (Target 1×24 jam)
                  </NativeSelectOption>
                  <NativeSelectOption value='Sedang'>
                    Sedang — Mengganggu kenyamanan selama perkuliahan (Target 2–3 hari kerja)
                  </NativeSelectOption>
                  <NativeSelectOption value='Rendah'>
                    Rendah — Mengganggu estetika (Target 7–14 hari kerja)
                  </NativeSelectOption>
                </NativeSelect>
              </div>

              {/* Pilihan Aksi: Tugaskan Teknisi vs Tolak Laporan */}
              <div className='space-y-2 text-left'>
                <Label className='text-xs font-semibold'>Keputusan Tindakan</Label>
                <div className='grid grid-cols-2 gap-2'>
                  <Button
                    type='button'
                    size='sm'
                    variant={actionMode === 'assign' ? 'default' : 'outline'}
                    onClick={() => setActionMode('assign')}
                    className='h-9 text-xs justify-center'
                  >
                    <Icons.tools className='mr-1.5 size-3.5' />
                    Tugaskan / Alihkan Teknisi
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant={actionMode === 'reject' ? 'destructive' : 'outline'}
                    onClick={() => setActionMode('reject')}
                    className='h-9 text-xs justify-center'
                  >
                    <Icons.close className='mr-1.5 size-3.5' />
                    Tolak Laporan (Ditolak)
                  </Button>
                </div>
              </div>

              {actionMode === 'assign' ? (
                <div className='space-y-2 text-left'>
                  <Label className='text-xs font-semibold'>
                    Pilih Teknisi Sarpras FT UNJ &amp; Cek Ketersediaan
                  </Label>
                  <div className='space-y-2 max-h-60 overflow-y-auto pr-1'>
                    {TEKNISI_MASTER.map((tek) => {
                      const isSelected = selectedTeknisiId === tek.id;
                      const isUnavailable = tek.ketersediaan === 'Tidak Tersedia';
                      return (
                        <button
                          key={tek.id}
                          type='button'
                          disabled={isUnavailable}
                          aria-label={`Pilih teknisi ${tek.nama} (${tek.ketersediaan})`}
                          onClick={() => setSelectedTeknisiId(tek.id)}
                          className={cn(
                            'w-full text-left rounded-lg border p-3 transition-colors flex items-center justify-between gap-3',
                            isSelected
                              ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                              : 'border-border hover:bg-muted/40',
                            isUnavailable && 'opacity-55 cursor-not-allowed hover:bg-transparent'
                          )}
                        >
                          <div className='min-w-0'>
                            <p className='text-xs font-semibold text-foreground truncate'>
                              {tek.nama}
                            </p>
                            <p className='text-[11px] text-muted-foreground truncate'>
                              {tek.spesialisasi}
                            </p>
                          </div>
                          <div className='flex items-center gap-2 shrink-0'>
                            <span className='text-[11px] text-muted-foreground tabular-nums'>
                              {tek.tugasAktif} tugas aktif
                            </span>
                            <Badge
                              variant='outline'
                              className={cn(
                                'text-[10px] font-medium whitespace-nowrap',
                                getAvailabilityBadgeClass(tek.ketersediaan)
                              )}
                            >
                              {tek.ketersediaan}
                            </Badge>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {isReassign && (
                    <div className='space-y-1.5 pt-2'>
                      <Label htmlFor='alasan-pengalihan' className='text-xs font-semibold'>
                        Alasan Pengalihan Teknisi (Reassignment) <span className='text-destructive'>*</span>
                      </Label>
                      <Textarea
                        id='alasan-pengalihan'
                        rows={2}
                        value={alasanPenolakan}
                        onChange={(e) => setAlasanPenolakan(e.target.value)}
                        placeholder='Tuliskan alasan pengalihan ke teknisi lain (misal: teknisi sebelumnya sedang tugas darurat)...'
                        className='text-xs'
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className='space-y-1.5 text-left'>
                  <Label htmlFor='alasan-penolakan' className='text-xs font-semibold text-destructive'>
                    Alasan Penolakan Laporan <span className='text-destructive'>*</span>
                  </Label>
                  <Textarea
                    id='alasan-penolakan'
                    rows={3}
                    value={alasanPenolakan}
                    onChange={(e) => setAlasanPenolakan(e.target.value)}
                    placeholder='Tuliskan alasan penolakan secara jelas (misal: duplikat laporan, di luar kewenangan Sarpras FT UNJ, atau lokasi tidak valid)...'
                    className='text-xs'
                  />
                </div>
              )}
            </div>

            <DialogFooter className='gap-2 pt-3 border-t'>
              <Button type='button' variant='outline' size='sm' onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button
                type='submit'
                size='sm'
                variant={actionMode === 'reject' ? 'destructive' : 'default'}
              >
                <Icons.check className='mr-1.5 size-3.5' />
                {actionMode === 'reject'
                  ? 'Simpan Penolakan'
                  : isReassign
                    ? 'Alihkan Teknisi'
                    : 'Konfirmasi & Teruskan ke Teknisi'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
  );
}

export function AdminStatusActionCell({ data }: CellActionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const currentStatus = normalizeReportStatus(data.status);
  const isClickable =
    currentStatus === 'MENUNGGU_VERIFIKASI' || currentStatus === 'DITUGASKAN';

  if (!isClickable) {
    return <StatusBadge status={currentStatus} />;
  }

  return (
    <>
      <button
        type='button'
        onClick={(e) => {
          e.stopPropagation();
          setModalOpen(true);
        }}
        title={
          currentStatus === 'MENUNGGU_VERIFIKASI'
            ? 'Klik untuk verifikasi admin & teruskan ke teknisi'
            : 'Klik untuk alihkan (reassign) teknisi'
        }
        className='group inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md'
      >
        <StatusBadge
          status={currentStatus}
          className='cursor-pointer transition-colors group-hover:border-primary group-hover:bg-primary/10 group-hover:text-foreground'
        />
      </button>

      <AdminVerifyAssignDialog
        data={data}
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialMode='assign'
      />
    </>
  );
}

export function CellAction({ data }: CellActionProps) {
  const [open, setOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'assign' | 'reject'>('assign');
  const router = useRouter();

  const deleteMutation = useMutation({
    ...deleteProductMutation,
    onSuccess: () => {
      toast.success('Laporan fasilitas berhasil dihapus');
      setOpen(false);
    },
    onError: () => {
      toast.error('Gagal menghapus laporan fasilitas');
    }
  });

  const handleOpenModal = (mode: 'assign' | 'reject') => {
    setModalMode(mode);
    setAssignOpen(true);
  };

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={() => deleteMutation.mutate(data.id)}
        loading={deleteMutation.isPending}
      />

      <AdminVerifyAssignDialog
        data={data}
        open={assignOpen}
        onOpenChange={setAssignOpen}
        initialMode={modalMode}
      />

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant='ghost' className='h-8 w-8 p-0' />}>
          <span className='sr-only'>Open menu</span>
          <Icons.ellipsis className='h-4 w-4' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-52'>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Aksi Laporan</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => handleOpenModal('assign')}>
              <Icons.tools className='mr-2 h-4 w-4' /> Tugaskan / Alihkan Teknisi
            </DropdownMenuItem>
            <DropdownMenuItem
              variant='destructive'
              onClick={() => handleOpenModal('reject')}
            >
              <Icons.close className='mr-2 h-4 w-4' /> Tolak Laporan
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push(`/dashboard/product/${data.id}`)}>
              <Icons.edit className='mr-2 h-4 w-4' /> Edit Detail
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setOpen(true)}>
              <Icons.trash className='mr-2 h-4 w-4' /> Hapus
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
