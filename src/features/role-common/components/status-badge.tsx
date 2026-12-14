import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import {
  getReportStatusMeta,
  type StatusLaporan
} from '@/lib/constants/report-status';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: StatusLaporan | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = getReportStatusMeta(status);

  return (
    <Badge
      variant='outline'
      className={cn(
        'min-w-[148px] rounded-md px-2.5 py-0.5 justify-center text-center text-[11px] font-medium tracking-tight shrink-0 whitespace-nowrap gap-1.5 border shadow-none',
        meta.badgeClass,
        className
      )}
    >
      <span className={cn('size-1.5 rounded-full shrink-0', meta.dotClass)} />
      <span>{meta.label}</span>
    </Badge>
  );
}

export default StatusBadge;
