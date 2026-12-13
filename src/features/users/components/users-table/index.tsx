'use client';

import * as React from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';
import { useSuspenseQuery } from '@tanstack/react-query';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { getSortingStateParser } from '@/lib/data-table-parsers';
import { usersQueryOptions } from '../../api/queries';
import { columns } from './columns';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

const CATEGORY_FILTERS = [
  { label: 'Semua Akun', roleValue: null, icon: Icons.teams },
  { label: 'Mahasiswa (Pelapor)', roleValue: 'Pelapor (Mahasiswa)', icon: Icons.user },
  { label: 'Dosen & Staf', roleValue: 'Pelapor (Dosen/Staf)', icon: Icons.briefcase },
  { label: 'Tim Teknisi', roleValue: 'Teknisi Listrik,Teknisi HVAC / AC,Teknisi Sarpras & Sipil', icon: Icons.tools },
  { label: 'Pimpinan Sarpras FT UNJ', roleValue: 'Pimpinan Sarpras FT UNJ', icon: Icons.crown }
];

export function UsersTable() {
  const [params, setParams] = useQueryStates({
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(10),
    name: parseAsString,
    role: parseAsString,
    // Same parser as the server searchParamsCache, so the prefetched query key matches
    sort: getSortingStateParser().withDefault([])
  });

  const filters = {
    page: params.page,
    limit: params.perPage,
    ...(params.name && { search: params.name }),
    ...(params.role && { roles: params.role }),
    ...(params.sort.length > 0 && { sort: JSON.stringify(params.sort) })
  };

  const { data } = useSuspenseQuery(usersQueryOptions(filters));

  const pageCount = Math.ceil(data.total_users / params.perPage);

  const { table } = useDataTable({
    data: data.users,
    columns,
    pageCount,
    shallow: true,
    debounceMs: 500,
    initialState: {
      columnPinning: { start: [], end: ['actions'] }
    }
  });

  const rawRole = params.role
    ? params.role.replace(/^in\./, '').replace(/^eq\./, '').replace(/"/g, '')
    : null;

  return (
    <DataTable table={table}>
      {/* Quick Category Filter Tabs */}
      <div className='flex flex-wrap items-center gap-2 border-b pb-3'>
        {CATEGORY_FILTERS.map((cat) => {
          const isSelected =
            cat.roleValue === null
              ? !rawRole
              : !!rawRole &&
                (rawRole === cat.roleValue ||
                  (cat.roleValue.includes(',') &&
                    cat.roleValue
                      .split(',')
                      .some((part) => rawRole.toLowerCase().includes(part.trim().toLowerCase()))));
          const Icon = cat.icon;
          return (
            <Button
              key={cat.label}
              variant={isSelected ? 'default' : 'outline'}
              size='sm'
              className={cn(
                'h-8 text-xs font-medium rounded-full px-3.5 transition-all',
                isSelected
                  ? 'shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => {
                setParams({
                  role: cat.roleValue,
                  page: 1
                });
              }}
            >
              <Icon className='mr-1.5 size-3.5' />
              {cat.label}
            </Button>
          );
        })}
      </div>

      <DataTableToolbar table={table} />
    </DataTable>
  );
}

export function UsersTableSkeleton() {
  return (
    <div className='flex flex-1 animate-pulse flex-col gap-4'>
      <div className='bg-muted h-10 w-full rounded' />
      <div className='bg-muted h-96 w-full rounded-lg' />
      <div className='bg-muted h-10 w-full rounded' />
    </div>
  );
}
