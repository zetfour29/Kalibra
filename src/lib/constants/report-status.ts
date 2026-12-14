import { formatWaktuLaporWib } from '@/lib/format-waktu';

export const REPORT_STATUS = {
  MENUNGGU_VERIFIKASI: 'MENUNGGU_VERIFIKASI',
  DITUGASKAN: 'DITUGASKAN',
  DALAM_PERBAIKAN: 'DALAM_PERBAIKAN',
  MENUNGGU_PERSETUJUAN: 'MENUNGGU_PERSETUJUAN',
  SELESAI: 'SELESAI',
  DITOLAK: 'DITOLAK'
} as const;

export type StatusLaporan = (typeof REPORT_STATUS)[keyof typeof REPORT_STATUS];

export type ActorRole = 'pelapor' | 'super_admin' | 'teknisi' | 'pimpinan';

export interface ReportStatusMeta {
  code: StatusLaporan;
  label: string;
  shortLabel: string;
  description: string;
  order: number;
  badgeClass: string;
  dotClass: string;
}

export const REPORT_STATUS_META: Record<StatusLaporan, ReportStatusMeta> = {
  MENUNGGU_VERIFIKASI: {
    code: 'MENUNGGU_VERIFIKASI',
    label: 'Menunggu Verifikasi',
    shortLabel: 'Verifikasi',
    description: 'Laporan baru masuk dan menunggu verifikasi urgensi serta penugasan SuperAdmin.',
    order: 1,
    badgeClass: 'bg-muted/50 text-muted-foreground border-border',
    dotClass: 'bg-amber-500'
  },
  DITUGASKAN: {
    code: 'DITUGASKAN',
    label: 'Ditugaskan',
    shortLabel: 'Ditugaskan',
    description: 'Teknisi telah ditunjuk dan tiket menunggu teknisi memulai pengerjaan.',
    order: 2,
    badgeClass: 'bg-background text-foreground border-border',
    dotClass: 'bg-foreground/60'
  },
  DALAM_PERBAIKAN: {
    code: 'DALAM_PERBAIKAN',
    label: 'Dalam Perbaikan',
    shortLabel: 'Perbaikan',
    description: 'Teknisi sedang mengerjakan perbaikan sarana prasarana di lapangan.',
    order: 3,
    badgeClass: 'bg-accent/70 text-accent-foreground border-primary/25',
    dotClass: 'bg-primary'
  },
  MENUNGGU_PERSETUJUAN: {
    code: 'MENUNGGU_PERSETUJUAN',
    label: 'Menunggu Persetujuan',
    shortLabel: 'ACC Pimpinan',
    description: 'Bukti perbaikan telah diunggah teknisi dan menunggu ACC Pimpinan.',
    order: 4,
    badgeClass: 'bg-muted text-foreground border-foreground/20',
    dotClass: 'bg-amber-500'
  },
  SELESAI: {
    code: 'SELESAI',
    label: 'Selesai (Closed)',
    shortLabel: 'Selesai',
    description: 'Perbaikan disetujui Pimpinan, fasilitas berfungsi normal, dan tiket ditutup.',
    order: 5,
    badgeClass: 'bg-primary/10 text-primary border-primary/25',
    dotClass: 'bg-primary'
  },
  DITOLAK: {
    code: 'DITOLAK',
    label: 'Ditolak',
    shortLabel: 'Ditolak',
    description: 'Laporan ditolak oleh SuperAdmin atau Pimpinan disertai alasan resmi.',
    order: 6,
    badgeClass: 'bg-destructive/10 text-destructive border-destructive/25',
    dotClass: 'bg-destructive'
  }
};

export const REPORT_STATUS_LIST: StatusLaporan[] = [
  'MENUNGGU_VERIFIKASI',
  'DITUGASKAN',
  'DALAM_PERBAIKAN',
  'MENUNGGU_PERSETUJUAN',
  'SELESAI',
  'DITOLAK'
];

export const REPORT_STATUS_OPTIONS: Array<{ value: StatusLaporan; label: string }> =
  REPORT_STATUS_LIST.map((code) => ({
    value: code,
    label: REPORT_STATUS_META[code].label
  }));

export function getReportStatusLabel(status: string | null | undefined): string {
  return REPORT_STATUS_META[normalizeReportStatus(status)].label;
}

export function getReportStatusMeta(status: string | null | undefined): ReportStatusMeta {
  return REPORT_STATUS_META[normalizeReportStatus(status)];
}

/**
 * Memetakan nilai status lama/legacy ke salah satu dari 6 enum resmi StatusLaporan.
 */
export function normalizeReportStatus(raw?: string | null): StatusLaporan {
  if (!raw) return 'MENUNGGU_VERIFIKASI';
  const upper = raw.trim().toUpperCase().replace(/[\s-]+/g, '_');

  if (upper in REPORT_STATUS) {
    return upper as StatusLaporan;
  }

  switch (upper) {
    case 'MENUNGGU':
    case 'PENDING':
    case 'OPEN':
    case 'BARU':
    case 'NEW':
    case 'WAITING':
      return 'MENUNGGU_VERIFIKASI';
    case 'DIPROSES':
    case 'ASSIGNED':
    case 'TODO':
      return 'DITUGASKAN';
    case 'IN_PROGRESS':
    case 'DALAM_PENANGANAN':
      return 'DALAM_PERBAIKAN';
    case 'WAITING_APPROVAL':
    case 'MENUNGGU_ACC':
    case 'REVIEW':
      return 'MENUNGGU_PERSETUJUAN';
    case 'DONE':
    case 'CLOSED':
    case 'SELESAI_(CLOSED)':
    case 'COMPLETED':
      return 'SELESAI';
    case 'REJECTED':
    case 'TOLAK':
      return 'DITOLAK';
    default:
      return 'MENUNGGU_VERIFIKASI';
  }
}

export interface StatusHistoryEntry {
  timestamp: string;
  actor: string;
  actorRole: ActorRole;
  fromStatus: StatusLaporan | null;
  toStatus: StatusLaporan;
  catatan?: string;
}

export function createStatusHistoryEntry(params: {
  actor: string;
  actorRole: ActorRole;
  fromStatus: StatusLaporan | null;
  toStatus: StatusLaporan;
  catatan?: string;
  timestampMs?: number;
}): StatusHistoryEntry {
  return {
    timestamp: formatWaktuLaporWib(params.timestampMs ?? Date.now()),
    actor: params.actor,
    actorRole: params.actorRole,
    fromStatus: params.fromStatus,
    toStatus: params.toStatus,
    ...(params.catatan?.trim() ? { catatan: params.catatan.trim() } : {})
  };
}

export function parseStatusHistory(raw?: string | null): StatusHistoryEntry[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === 'object' && typeof item.toStatus === 'string')
      .map((item) => ({
        timestamp: String(item.timestamp ?? ''),
        actor: String(item.actor ?? 'Sistem'),
        actorRole: (item.actorRole as ActorRole) || 'super_admin',
        fromStatus: item.fromStatus ? normalizeReportStatus(String(item.fromStatus)) : null,
        toStatus: normalizeReportStatus(String(item.toStatus)),
        ...(typeof item.catatan === 'string' && item.catatan.trim()
          ? { catatan: item.catatan.trim() }
          : {})
      }));
  } catch {
    return [];
  }
}

export interface TransitionRule {
  from: StatusLaporan;
  to: StatusLaporan;
  allowedRoles: ActorRole[];
  requiresReason?: boolean;
  requiresPhoto?: boolean;
  requiresTeknisi?: boolean;
  description: string;
}

export const ALLOWED_STATUS_TRANSITIONS: TransitionRule[] = [
  {
    from: 'MENUNGGU_VERIFIKASI',
    to: 'DITUGASKAN',
    allowedRoles: ['super_admin'],
    requiresTeknisi: true,
    description: 'SuperAdmin memvalidasi urgensi dan menugaskan teknisi.'
  },
  {
    from: 'MENUNGGU_VERIFIKASI',
    to: 'DITOLAK',
    allowedRoles: ['super_admin'],
    requiresReason: true,
    description: 'SuperAdmin menolak laporan dengan alasan wajib.'
  },
  {
    from: 'DITUGASKAN',
    to: 'DITUGASKAN',
    allowedRoles: ['super_admin'],
    requiresTeknisi: true,
    requiresReason: true,
    description: 'SuperAdmin mengalihkan (reassign) tiket ke teknisi lain dengan alasan wajib.'
  },
  {
    from: 'DITUGASKAN',
    to: 'DALAM_PERBAIKAN',
    allowedRoles: ['teknisi'],
    description: 'Teknisi mengklaim dan memulai pengerjaan perbaikan.'
  },
  {
    from: 'DALAM_PERBAIKAN',
    to: 'MENUNGGU_PERSETUJUAN',
    allowedRoles: ['teknisi'],
    requiresPhoto: true,
    requiresReason: true,
    description: 'Teknisi mengunggah foto bukti after-repair dan catatan pengerjaan.'
  },
  {
    from: 'MENUNGGU_PERSETUJUAN',
    to: 'SELESAI',
    allowedRoles: ['pimpinan'],
    description: 'Pimpinan menyetujui (ACC) hasil perbaikan dan menutup tiket.'
  },
  {
    from: 'MENUNGGU_PERSETUJUAN',
    to: 'DALAM_PERBAIKAN',
    allowedRoles: ['pimpinan'],
    requiresReason: true,
    description: 'Pimpinan meminta revisi perbaikan kepada teknisi dengan alasan wajib.'
  },
  {
    from: 'MENUNGGU_PERSETUJUAN',
    to: 'DITOLAK',
    allowedRoles: ['pimpinan'],
    requiresReason: true,
    description: 'Pimpinan menolak laporan secara permanen dengan alasan wajib.'
  }
];

export interface ValidateTransitionInput {
  currentStatus: StatusLaporan;
  nextStatus: StatusLaporan;
  actorRole: ActorRole;
  reason?: string | null;
  fotoPengerjaanUrl?: string | null;
  teknisiNama?: string | null;
}

export interface ValidateTransitionResult {
  valid: boolean;
  error?: string;
}

export function validateStatusTransition(
  input: ValidateTransitionInput
): ValidateTransitionResult {
  const { currentStatus, nextStatus, actorRole, reason, fotoPengerjaanUrl, teknisiNama } = input;

  const matchingRule = ALLOWED_STATUS_TRANSITIONS.find(
    (rule) =>
      rule.from === currentStatus &&
      rule.to === nextStatus &&
      rule.allowedRoles.includes(actorRole)
  );

  if (!matchingRule) {
    return {
      valid: false,
      error: `Transisi status dari "${REPORT_STATUS_META[currentStatus].label}" ke "${REPORT_STATUS_META[nextStatus].label}" tidak diizinkan untuk peran ${actorRole}.`
    };
  }

  if (
    matchingRule.requiresTeknisi &&
    (!teknisiNama || !teknisiNama.trim() || teknisiNama.trim().toLowerCase() === 'belum ditugaskan')
  ) {
    return {
      valid: false,
      error: 'Teknisi wajib dipilih sebelum menugaskan atau mengalihkan laporan.'
    };
  }

  if (matchingRule.requiresPhoto && (!fotoPengerjaanUrl || !fotoPengerjaanUrl.trim())) {
    return {
      valid: false,
      error:
        'Foto bukti perbaikan (after-repair) wajib diunggah sebelum mengajukan persetujuan Pimpinan.'
    };
  }

  if (matchingRule.requiresReason && (!reason || !reason.trim())) {
    if (currentStatus === 'DITUGASKAN' && nextStatus === 'DITUGASKAN') {
      return { valid: false, error: 'Alasan pengalihan (reassignment) teknisi wajib diisi.' };
    }
    if (nextStatus === 'DITOLAK') {
      return { valid: false, error: 'Alasan penolakan laporan wajib diisi.' };
    }
    if (currentStatus === 'MENUNGGU_PERSETUJUAN' && nextStatus === 'DALAM_PERBAIKAN') {
      return { valid: false, error: 'Alasan permintaan revisi wajib diisi oleh Pimpinan.' };
    }
    if (nextStatus === 'MENUNGGU_PERSETUJUAN') {
      return {
        valid: false,
        error: 'Catatan pengerjaan teknisi wajib diisi sebelum mengajukan persetujuan.'
      };
    }
    return { valid: false, error: 'Catatan atau alasan perubahan status wajib diisi.' };
  }

  return { valid: true };
}

/**
 * Feedback & rating 1-5 bintang HANYA aktif untuk laporan berstatus SELESAI.
 */
export function canSubmitFeedback(status: string | null | undefined): boolean {
  return normalizeReportStatus(status) === 'SELESAI';
}
