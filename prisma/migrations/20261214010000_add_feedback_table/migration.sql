-- CreateTable
CREATE TABLE IF NOT EXISTS "feedback" (
    "id" TEXT NOT NULL,
    "target" TEXT NOT NULL DEFAULT 'teknisi',
    "laporan_id" TEXT,
    "judul" TEXT NOT NULL,
    "kategori" TEXT NOT NULL DEFAULT 'Umum',
    "gedung" TEXT NOT NULL DEFAULT 'Kampus FT UNJ',
    "ruang" TEXT NOT NULL DEFAULT 'Layanan Umum',
    "lokasi" TEXT NOT NULL DEFAULT 'Kampus FT UNJ',
    "pelapor_id" TEXT,
    "pelapor_nama" TEXT NOT NULL,
    "pelapor_email" TEXT NOT NULL,
    "teknisi_nama" TEXT NOT NULL DEFAULT 'Tim Teknisi Sarpras FT UNJ',
    "rating" INTEGER NOT NULL,
    "komentar" TEXT NOT NULL,
    "tags" TEXT NOT NULL DEFAULT '[]',
    "tanggal" TEXT NOT NULL,
    "created_at" BIGINT NOT NULL,

    CONSTRAINT "feedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "feedback_target_idx" ON "feedback"("target");
CREATE INDEX IF NOT EXISTS "feedback_laporan_id_idx" ON "feedback"("laporan_id");
CREATE INDEX IF NOT EXISTS "feedback_pelapor_id_idx" ON "feedback"("pelapor_id");
CREATE INDEX IF NOT EXISTS "feedback_created_at_idx" ON "feedback"("created_at");
