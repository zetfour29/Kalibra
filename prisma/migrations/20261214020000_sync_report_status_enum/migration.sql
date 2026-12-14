-- Add status_history column for state machine audit log
ALTER TABLE "laporan" ADD COLUMN IF NOT EXISTS "status_history" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "laporan" ALTER COLUMN "status" SET DEFAULT 'MENUNGGU_VERIFIKASI';

-- Migrate legacy status labels to canonical 6-status enum
UPDATE "laporan" SET "status" = 'MENUNGGU_VERIFIKASI' WHERE "status" IN ('Menunggu', 'Pending', 'Open', 'Baru');
UPDATE "laporan" SET "status" = 'DITUGASKAN' WHERE "status" IN ('Diproses', 'Assigned');
UPDATE "laporan" SET "status" = 'DALAM_PERBAIKAN' WHERE "status" IN ('Dalam Perbaikan', 'In Progress');
UPDATE "laporan" SET "status" = 'MENUNGGU_PERSETUJUAN' WHERE "status" IN ('Menunggu Persetujuan', 'Waiting Approval');
UPDATE "laporan" SET "status" = 'SELESAI' WHERE "status" IN ('Selesai', 'Done', 'Closed', 'Selesai (Closed)');
UPDATE "laporan" SET "status" = 'DITOLAK' WHERE "status" IN ('Ditolak', 'Rejected');
