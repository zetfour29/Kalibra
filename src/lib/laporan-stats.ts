import { MOCK_LAPORAN, type LaporanItem } from '@/lib/mock/unj-fix';
import { normalizeReportStatus } from '@/lib/constants/report-status';

export interface FeedbackReviewEntry {
  id: string;
  reportId: string;
  judul: string;
  kategori: string;
  gedung: string;
  ruang: string;
  lokasi: string;
  pelaporNama: string;
  pelaporEmail: string;
  teknisiNama: string;
  rating: number;
  komentar: string;
  tanggal: string;
  tags: string[];
}

export interface StarDistributionItem {
  stars: 5 | 4 | 3 | 2 | 1;
  count: number;
  percentage: number;
}

export interface SatisfactionSummary {
  averageRating: number;
  totalReviews: number;
  csatPercentage: number;
  distribution: StarDistributionItem[];
  reviews: FeedbackReviewEntry[];
}

export interface SystemMetricsSummary {
  totalLaporan: number;
  menungguVerifikasiCount: number;
  ditugaskanCount: number;
  dalamPerbaikanCount: number;
  menungguPersetujuanCount: number;
  selesaiCount: number;
  ditolakCount: number;
  // Ringkasan agregat kompatibilitas dashboard
  diprosesCount: number;
  menungguCount: number;
  selesaiPercentage: number;
  slaResponJam: number;
  satisfaction: SatisfactionSummary;
}

function deriveReviewTags(item: LaporanItem): string[] {
  const rating = item.feedback?.rating ?? 5;
  if (rating >= 5) {
    if (item.kategori.includes('Elektrikal')) {
      return ['Respon Cepat', 'Teknisi Ramah & Sopan', 'Fasilitas Berfungsi Normal'];
    }
    return ['Penanganan Rapi', 'Tuntas Tepat Waktu', 'Fasilitas Berfungsi Normal'];
  }
  if (rating === 4) {
    return ['Penanganan Rapi', 'Fasilitas Berfungsi Normal'];
  }
  return ['Cukup Baik'];
}

export function extractFeedbackReviews(
  reports: LaporanItem[] = MOCK_LAPORAN
): FeedbackReviewEntry[] {
  return reports
    .filter((r) => Boolean(r.feedback))
    .map((r) => ({
      id: `REV-${r.id}`,
      reportId: r.id,
      judul: r.judul,
      kategori: r.kategori,
      gedung: r.gedung,
      ruang: r.ruang,
      lokasi: r.lokasi,
      pelaporNama: r.pelaporNama,
      pelaporEmail: r.pelaporEmail,
      teknisiNama: r.teknisiNama || 'Tim Teknisi Sarpras FT UNJ',
      rating: r.feedback!.rating,
      komentar: r.feedback!.komentar,
      tanggal: r.feedback!.tanggal,
      tags: deriveReviewTags(r)
    }))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
}

export function computeSatisfactionSummary(reviews: FeedbackReviewEntry[]): SatisfactionSummary {
  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
      : 0;
  const satisfiedCount = reviews.filter((r) => r.rating >= 4).length;
  const csatPercentage = totalReviews > 0 ? Math.round((satisfiedCount / totalReviews) * 100) : 0;

  const starsOrder: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];
  const distribution: StarDistributionItem[] = starsOrder.map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { stars, count, percentage };
  });

  return {
    averageRating,
    totalReviews,
    csatPercentage,
    distribution,
    reviews
  };
}

export function getSystemMetrics(reports: LaporanItem[] = MOCK_LAPORAN): SystemMetricsSummary {
  const totalLaporan = reports.length;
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
  const selesaiPercentage = totalLaporan > 0 ? Math.round((selesaiCount / totalLaporan) * 100) : 0;

  const reviews = extractFeedbackReviews(reports);
  const satisfaction = computeSatisfactionSummary(reviews);

  return {
    totalLaporan,
    menungguVerifikasiCount,
    ditugaskanCount,
    dalamPerbaikanCount,
    menungguPersetujuanCount,
    selesaiCount,
    ditolakCount,
    diprosesCount,
    menungguCount,
    selesaiPercentage,
    slaResponJam: 2,
    satisfaction
  };
}

export function getTeknisiSatisfaction(
  teknisiKeyword: string = 'Budi Santoso',
  reports: LaporanItem[] = MOCK_LAPORAN
): SatisfactionSummary {
  const allReviews = extractFeedbackReviews(reports);
  const matched = allReviews.filter((r) =>
    r.teknisiNama.toLowerCase().includes(teknisiKeyword.toLowerCase())
  );
  return computeSatisfactionSummary(matched.length > 0 ? matched : allReviews);
}
