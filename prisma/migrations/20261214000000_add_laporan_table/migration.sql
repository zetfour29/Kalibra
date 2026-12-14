-- CreateTable
CREATE TABLE IF NOT EXISTS "laporan" (
    "id" TEXT NOT NULL,
    "seq_id" SERIAL NOT NULL,
    "judul" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "gedung" TEXT NOT NULL,
    "lantai" TEXT,
    "ruang" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "pelapor_id" TEXT,
    "pelapor_nama" TEXT NOT NULL,
    "pelapor_email" TEXT NOT NULL,
    "pelapor_telepon" TEXT NOT NULL DEFAULT '-',
    "teknisi_id" TEXT,
    "teknisi_nama" TEXT NOT NULL DEFAULT 'Belum ditugaskan',
    "status" TEXT NOT NULL DEFAULT 'Menunggu',
    "prioritas" TEXT NOT NULL DEFAULT 'Sedang',
    "tanggal" TEXT NOT NULL,
    "foto_url" TEXT,
    "foto_pengerjaan_url" TEXT,
    "catatan_teknisi" TEXT,
    "catatan_pimpinan" TEXT,
    "alasan_penolakan" TEXT,
    "feedback_rating" INTEGER,
    "feedback_komentar" TEXT,
    "feedback_tanggal" TEXT,
    "created_at" BIGINT NOT NULL,
    "updated_at" BIGINT NOT NULL,

    CONSTRAINT "laporan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "laporan_seq_id_key" ON "laporan"("seq_id");
CREATE INDEX IF NOT EXISTS "laporan_status_idx" ON "laporan"("status");
CREATE INDEX IF NOT EXISTS "laporan_kategori_idx" ON "laporan"("kategori");
CREATE INDEX IF NOT EXISTS "laporan_pelapor_id_idx" ON "laporan"("pelapor_id");
CREATE INDEX IF NOT EXISTS "laporan_teknisi_id_idx" ON "laporan"("teknisi_id");
CREATE INDEX IF NOT EXISTS "laporan_created_at_idx" ON "laporan"("created_at");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'laporan_pelapor_id_fkey'
    ) THEN
        ALTER TABLE "laporan"
            ADD CONSTRAINT "laporan_pelapor_id_fkey"
            FOREIGN KEY ("pelapor_id") REFERENCES "users"("id")
            ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'laporan_teknisi_id_fkey'
    ) THEN
        ALTER TABLE "laporan"
            ADD CONSTRAINT "laporan_teknisi_id_fkey"
            FOREIGN KEY ("teknisi_id") REFERENCES "users"("id")
            ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
