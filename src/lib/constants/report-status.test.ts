import { describe, it, expect } from 'vitest';
import {
  REPORT_STATUS_LIST,
  REPORT_STATUS_META,
  canSubmitFeedback,
  createStatusHistoryEntry,
  normalizeReportStatus,
  validateStatusTransition
} from './report-status';

describe('Report Status Single Source of Truth (6 Official Statuses)', () => {
  it('defines exactly 6 official statuses with canonical Indonesian labels', () => {
    expect(REPORT_STATUS_LIST).toEqual([
      'MENUNGGU_VERIFIKASI',
      'DITUGASKAN',
      'DALAM_PERBAIKAN',
      'MENUNGGU_PERSETUJUAN',
      'SELESAI',
      'DITOLAK'
    ]);
    expect(REPORT_STATUS_META.MENUNGGU_VERIFIKASI.label).toBe('Menunggu Verifikasi');
    expect(REPORT_STATUS_META.DITUGASKAN.label).toBe('Ditugaskan');
    expect(REPORT_STATUS_META.DALAM_PERBAIKAN.label).toBe('Dalam Perbaikan');
    expect(REPORT_STATUS_META.MENUNGGU_PERSETUJUAN.label).toBe('Menunggu Persetujuan');
    expect(REPORT_STATUS_META.SELESAI.label).toBe('Selesai (Closed)');
    expect(REPORT_STATUS_META.DITOLAK.label).toBe('Ditolak');
  });

  it('normalizes legacy status labels cleanly into the 6 official enums', () => {
    expect(normalizeReportStatus('Menunggu')).toBe('MENUNGGU_VERIFIKASI');
    expect(normalizeReportStatus('Pending')).toBe('MENUNGGU_VERIFIKASI');
    expect(normalizeReportStatus('Open')).toBe('MENUNGGU_VERIFIKASI');
    expect(normalizeReportStatus('Baru')).toBe('MENUNGGU_VERIFIKASI');
    expect(normalizeReportStatus('Diproses')).toBe('DITUGASKAN');
    expect(normalizeReportStatus('In Progress')).toBe('DALAM_PERBAIKAN');
    expect(normalizeReportStatus('Dalam Perbaikan')).toBe('DALAM_PERBAIKAN');
    expect(normalizeReportStatus('Menunggu Persetujuan')).toBe('MENUNGGU_PERSETUJUAN');
    expect(normalizeReportStatus('Done')).toBe('SELESAI');
    expect(normalizeReportStatus('Selesai')).toBe('SELESAI');
    expect(normalizeReportStatus('Ditolak')).toBe('DITOLAK');
  });

  it('allows feedback ONLY for SELESAI status', () => {
    expect(canSubmitFeedback('SELESAI')).toBe(true);
    expect(canSubmitFeedback('MENUNGGU_VERIFIKASI')).toBe(false);
    expect(canSubmitFeedback('DITUGASKAN')).toBe(false);
    expect(canSubmitFeedback('DALAM_PERBAIKAN')).toBe(false);
    expect(canSubmitFeedback('MENUNGGU_PERSETUJUAN')).toBe(false);
    expect(canSubmitFeedback('DITOLAK')).toBe(false);
  });
});

describe('Report Status State Machine Transitions', () => {
  it('SuperAdmin: MENUNGGU_VERIFIKASI -> DITUGASKAN requires teknisi', () => {
    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_VERIFIKASI',
        nextStatus: 'DITUGASKAN',
        actorRole: 'super_admin',
        teknisiNama: 'Belum ditugaskan'
      }).valid
    ).toBe(false);

    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_VERIFIKASI',
        nextStatus: 'DITUGASKAN',
        actorRole: 'super_admin',
        teknisiNama: 'Budi Santoso, S.T.'
      }).valid
    ).toBe(true);
  });

  it('SuperAdmin: MENUNGGU_VERIFIKASI -> DITOLAK requires rejection reason', () => {
    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_VERIFIKASI',
        nextStatus: 'DITOLAK',
        actorRole: 'super_admin',
        reason: ''
      }).valid
    ).toBe(false);

    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_VERIFIKASI',
        nextStatus: 'DITOLAK',
        actorRole: 'super_admin',
        reason: 'Laporan duplikat dengan tiket LAP-2026-001.'
      }).valid
    ).toBe(true);
  });

  it('SuperAdmin: DITUGASKAN -> DITUGASKAN (reassign) requires teknisi and reason', () => {
    expect(
      validateStatusTransition({
        currentStatus: 'DITUGASKAN',
        nextStatus: 'DITUGASKAN',
        actorRole: 'super_admin',
        teknisiNama: 'Agus Setiawan',
        reason: ''
      }).valid
    ).toBe(false);

    expect(
      validateStatusTransition({
        currentStatus: 'DITUGASKAN',
        nextStatus: 'DITUGASKAN',
        actorRole: 'super_admin',
        teknisiNama: 'Agus Setiawan',
        reason: 'Teknisi sebelumnya sedang menangani kondisi darurat.'
      }).valid
    ).toBe(true);
  });

  it('Teknisi: DITUGASKAN -> DALAM_PERBAIKAN allowed, direct close to SELESAI forbidden', () => {
    expect(
      validateStatusTransition({
        currentStatus: 'DITUGASKAN',
        nextStatus: 'DALAM_PERBAIKAN',
        actorRole: 'teknisi'
      }).valid
    ).toBe(true);

    expect(
      validateStatusTransition({
        currentStatus: 'DALAM_PERBAIKAN',
        nextStatus: 'SELESAI',
        actorRole: 'teknisi',
        fotoPengerjaanUrl: 'https://example.com/after.jpg',
        reason: 'Sudah selesai'
      }).valid
    ).toBe(false);
  });

  it('Teknisi: DALAM_PERBAIKAN -> MENUNGGU_PERSETUJUAN requires after-repair photo and notes', () => {
    expect(
      validateStatusTransition({
        currentStatus: 'DALAM_PERBAIKAN',
        nextStatus: 'MENUNGGU_PERSETUJUAN',
        actorRole: 'teknisi',
        fotoPengerjaanUrl: '',
        reason: 'AC sudah dingin'
      }).valid
    ).toBe(false);

    expect(
      validateStatusTransition({
        currentStatus: 'DALAM_PERBAIKAN',
        nextStatus: 'MENUNGGU_PERSETUJUAN',
        actorRole: 'teknisi',
        fotoPengerjaanUrl: 'https://example.com/after.jpg',
        reason: ''
      }).valid
    ).toBe(false);

    expect(
      validateStatusTransition({
        currentStatus: 'DALAM_PERBAIKAN',
        nextStatus: 'MENUNGGU_PERSETUJUAN',
        actorRole: 'teknisi',
        fotoPengerjaanUrl: 'https://example.com/after.jpg',
        reason: 'Filter AC dibersihkan dan freon diisi ulang.'
      }).valid
    ).toBe(true);
  });

  it('Pimpinan: MENUNGGU_PERSETUJUAN -> SELESAI / DALAM_PERBAIKAN (revision) / DITOLAK', () => {
    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_PERSETUJUAN',
        nextStatus: 'SELESAI',
        actorRole: 'pimpinan'
      }).valid
    ).toBe(true);

    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_PERSETUJUAN',
        nextStatus: 'DALAM_PERBAIKAN',
        actorRole: 'pimpinan',
        reason: ''
      }).valid
    ).toBe(false);

    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_PERSETUJUAN',
        nextStatus: 'DALAM_PERBAIKAN',
        actorRole: 'pimpinan',
        reason: 'Foto bukti kurang jelas, mohon lampirkan pengukuran suhu.'
      }).valid
    ).toBe(true);

    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_PERSETUJUAN',
        nextStatus: 'DITOLAK',
        actorRole: 'pimpinan',
        reason: ''
      }).valid
    ).toBe(false);

    expect(
      validateStatusTransition({
        currentStatus: 'MENUNGGU_PERSETUJUAN',
        nextStatus: 'DITOLAK',
        actorRole: 'pimpinan',
        reason: 'Pengajuan tidak sesuai standar pengadaan.'
      }).valid
    ).toBe(true);
  });

  it('creates a valid status history log entry with WIB timestamp', () => {
    const entry = createStatusHistoryEntry({
      actor: 'Budi Santoso, S.T.',
      actorRole: 'teknisi',
      fromStatus: 'DITUGASKAN',
      toStatus: 'DALAM_PERBAIKAN',
      catatan: 'Mulai pengerjaan di lokasi'
    });
    expect(entry.actor).toBe('Budi Santoso, S.T.');
    expect(entry.fromStatus).toBe('DITUGASKAN');
    expect(entry.toStatus).toBe('DALAM_PERBAIKAN');
    expect(entry.timestamp).toContain('WIB');
  });
});
