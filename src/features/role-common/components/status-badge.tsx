import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import type { StatusLaporan } from '@/lib/mock/unj-fix';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: StatusLaporan | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant =
    status === 'Selesai'
      ? 'default'
      : status === 'Ditolak'
        ? 'destructive'
        : status === 'Menunggu'
          ? 'secondary'
          : 'outline';

  const themeAccentClass =
    status === 'Menunggu Persetujuan'
      ? 'bg-accent text-accent-foreground border-primary/25'
      : status === 'Dalam Perbaikan' || status === 'Diproses'
        ? 'bg-muted/50 text-foreground border-border'
        : '';

  return (
    <Badge
      variant={variant}
      className={cn(
        'w-[152px] px-2.5 justify-center text-center font-medium shrink-0 whitespace-nowrap',
        themeAccentClass,
        className
      )}
    >
      {status}
    </Badge>
  );
}

export default StatusBadge;
