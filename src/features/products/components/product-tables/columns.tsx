'use client';

import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import type { Product } from '../../api/types';
import type { UrgensiLaporan } from '@/constants/mock-api';
import type { ColumnDef } from '@tanstack/react-table';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { Icons } from '@/components/icons';
import Image from 'next/image';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { updateProduct } from '../../api/service';
import { productKeys } from '../../api/queries';
import { formatWaktuLaporWib } from '@/lib/format-waktu';
import { StatusBadge } from '@/features/role-common/components/status-badge';
import { CellAction } from './cell-action';
import { CATEGORY_OPTIONS } from './options';

const URGENSI_OPTIONS: UrgensiLaporan[] = ['Rendah', 'Sedang', 'Tinggi', 'Darurat'];

function UrgensiSelectorCell({ item }: { item: Product }) {
  const [urgensi, setUrgensi] = React.useState<UrgensiLaporan>(item.prioritas || 'Sedang');
  const queryClient = useQueryClient();

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextVal = e.target.value as UrgensiLaporan;
    setUrgensi(nextVal);
    try {
      await updateProduct(item.id, { prioritas: nextVal });
      await queryClient.invalidateQueries({ queryKey: productKeys.all });
      toast.success(`Tingkat urgensi "${item.name}" ditetapkan ke ${nextVal} oleh SuperAdmin.`);
    } catch {
      setUrgensi(item.prioritas || 'Sedang');
      toast.error('Gagal menyimpan perubahan tingkat urgensi ke database.');
    }
  };

  return (
    <div
      className='min-w-[126px]'
      role='presentation'
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <NativeSelect
        value={urgensi}
        onChange={handleChange}
        aria-label={`Tetapkan tingkat urgensi untuk ${item.name}`}
        className='h-8 text-xs font-medium bg-background'
      >
        {URGENSI_OPTIONS.map((opt) => (
          <NativeSelectOption key={opt} value={opt}>
            {opt}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

export const columns: ColumnDef<DataTableFeatures, Product>[] = [
  {
    accessorKey: 'photo_url',
    header: 'FOTO',
    cell: ({ row }) => {
      return (
        <div className='relative aspect-square w-12'>
          <Image
            src={row.getValue('photo_url')}
            alt={row.getValue('name')}
            fill
            sizes='64px'
            className='rounded-lg object-cover'
          />
        </div>
      );
    }
  },
  {
    id: 'name',
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} label='Fasilitas & Lokasi' />,
    cell: ({ cell }) => (
      <div className='font-medium text-sm max-w-[260px] leading-snug'>
        {cell.getValue<Product['name']>()}
      </div>
    ),
    meta: {
      label: 'Fasilitas',
      placeholder: 'Cari laporan fasilitas...',
      variant: 'text',
      icon: Icons.text
    },
    enableColumnFilter: true
  },
  {
    id: 'category',
    accessorKey: 'category',
    enableSorting: false,
    header: ({ column }) => <DataTableColumnHeader column={column} label='Kategori' />,
    cell: ({ cell }) => {
      const category = cell.getValue<Product['category']>();
      return (
        <Badge variant='outline' className='font-normal whitespace-nowrap'>
          {category}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Kategori',
      variant: 'multiSelect',
      options: CATEGORY_OPTIONS
    }
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: 'STATUS LAPORAN',
    cell: ({ row }) => (
      <StatusBadge status={row.original.status || 'MENUNGGU_VERIFIKASI'} />
    )
  },
  {
    id: 'prioritas',
    accessorKey: 'prioritas',
    header: 'TINGKAT URGENSI (ADMIN)',
    cell: ({ row }) => <UrgensiSelectorCell item={row.original} />
  },
  {
    accessorKey: 'created_at',
    header: 'WAKTU LAPOR',
    cell: ({ row }) => (
      <span className='text-xs text-muted-foreground whitespace-nowrap tabular-nums'>
        {formatWaktuLaporWib(row.original.created_at)}
      </span>
    )
  },
  {
    accessorKey: 'price',
    header: 'TOTAL REPORTS',
    cell: ({ row }) => (
      <span className='font-semibold tabular-nums whitespace-nowrap text-sm'>
        {row.getValue<number>('price')} laporan
      </span>
    )
  },
  {
    accessorKey: 'description',
    header: 'DESKRIPSI',
    cell: ({ cell }) => (
      <p className='text-xs text-muted-foreground max-w-[260px] line-clamp-2 leading-relaxed'>
        {cell.getValue<string>()}
      </p>
    )
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
