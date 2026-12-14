import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const BCRYPT_COST = 12;

async function hash(pwd) {
  return bcrypt.hash(pwd, BCRYPT_COST);
}

async function main() {
  console.log('Seeding Supabase PostgreSQL database...');
  const now = Date.now();

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@unj.ac.id').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'AdminUNJ2026!';

  // 1. Super Admin
  const adminHash = await hash(adminPassword);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      password_hash: adminHash,
      must_change_password: false,
      role: 'super_admin',
      status: 'aktif',
      updated_at: BigInt(now)
    },
    create: {
      nama: 'Super Administrator BPU UNJ',
      email: adminEmail,
      nomor_identitas: '197001011995011001',
      jenis_identitas: 'nip',
      password_hash: adminHash,
      role: 'super_admin',
      status: 'aktif',
      nama_pt: 'Universitas Negeri Jakarta',
      nama_prodi: 'Pusat Komputer & TI',
      nomor_hp: '081299990001',
      must_change_password: false,
      failed_login_count: 0,
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });

  // 1b. Super Admin alias (admin@unj.ac.id / AdminUNJ2026!)
  const aliasAdminHash = await hash('AdminUNJ2026!');
  await prisma.user.upsert({
    where: { email: 'admin@unj.ac.id' },
    update: {
      password_hash: aliasAdminHash,
      must_change_password: false,
      role: 'super_admin',
      status: 'aktif',
      updated_at: BigInt(now)
    },
    create: {
      nama: 'Super Administrator UNJ',
      email: 'admin@unj.ac.id',
      nomor_identitas: '197001011995011002',
      jenis_identitas: 'nip',
      password_hash: aliasAdminHash,
      role: 'super_admin',
      status: 'aktif',
      nama_pt: 'Universitas Negeri Jakarta',
      nama_prodi: 'Pusat Komputer & TI',
      nomor_hp: '081299990002',
      must_change_password: false,
      failed_login_count: 0,
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });
  console.log(`✓ Super Admin seeded: ${adminEmail} & admin@unj.ac.id`);

  // 2. Pelapor (Mahasiswa)
  const pelaporEmail = 'pelapor@unj.ac.id';
  const pelaporHash = await hash('Pelapor123!');
  await prisma.user.upsert({
    where: { email: pelaporEmail },
    update: { password_hash: pelaporHash, status: 'aktif' },
    create: {
      nama: 'Ahmad Fauzi',
      email: pelaporEmail,
      nomor_identitas: '1313620001',
      jenis_identitas: 'nim',
      password_hash: pelaporHash,
      role: 'pelapor',
      status: 'aktif',
      nama_pt: 'Universitas Negeri Jakarta',
      nama_prodi: 'S1 Ilmu Komputer',
      nomor_hp: '081234567890',
      must_change_password: false,
      failed_login_count: 0,
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });
  console.log(`✓ Pelapor seeded: ${pelaporEmail}`);

  // 3. Teknisi
  const teknisiEmail = 'teknisi@unj.ac.id';
  const teknisiHash = await hash('Teknisi123!');
  await prisma.user.upsert({
    where: { email: teknisiEmail },
    update: { password_hash: teknisiHash, status: 'aktif' },
    create: {
      nama: 'Budi Santoso, S.T.',
      email: teknisiEmail,
      nomor_identitas: '198001012010121001',
      jenis_identitas: 'nip',
      password_hash: teknisiHash,
      role: 'teknisi',
      status: 'aktif',
      nama_pt: 'Universitas Negeri Jakarta',
      nama_prodi: 'Unit Pelaksana Teknis Sarpras',
      nomor_hp: '081298765432',
      must_change_password: false,
      failed_login_count: 0,
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });
  console.log(`✓ Teknisi seeded: ${teknisiEmail}`);

  // 4. Pimpinan
  const pimpinanEmail = 'pimpinan@unj.ac.id';
  const pimpinanHash = await hash('Pimpinan123!');
  await prisma.user.upsert({
    where: { email: pimpinanEmail },
    update: { password_hash: pimpinanHash, status: 'aktif' },
    create: {
      nama: 'Prof. Dr. Ir. Hendra Gunawan, M.T.',
      email: pimpinanEmail,
      nomor_identitas: '197505052005011002',
      jenis_identitas: 'nip',
      password_hash: pimpinanHash,
      role: 'pimpinan',
      status: 'aktif',
      nama_pt: 'Universitas Negeri Jakarta',
      nama_prodi: 'Dekanat Fakultas Teknik',
      nomor_hp: '081122334455',
      must_change_password: false,
      failed_login_count: 0,
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });
  console.log(`✓ Pimpinan seeded: ${pimpinanEmail}`);

  // 5. Akun Nonaktif (untuk pengujian penolakan akun dinonaktifkan)
  const nonaktifEmail = 'nonaktif@unj.ac.id';
  const nonaktifHash = await hash('Nonaktif123!');
  await prisma.user.upsert({
    where: { email: nonaktifEmail },
    update: { password_hash: nonaktifHash, status: 'nonaktif' },
    create: {
      nama: 'User Dinonaktifkan',
      email: nonaktifEmail,
      nomor_identitas: '1313620999',
      jenis_identitas: 'nim',
      password_hash: nonaktifHash,
      role: 'pelapor',
      status: 'nonaktif',
      nama_pt: 'Universitas Negeri Jakarta',
      nama_prodi: 'S1 Sistem Informasi',
      nomor_hp: '081399998888',
      must_change_password: false,
      failed_login_count: 0,
      created_at: BigInt(now),
      updated_at: BigInt(now)
    }
  });
  console.log(`✓ Akun Nonaktif seeded: ${nonaktifEmail}`);

  // Ambil ID pelapor & teknisi yang baru di-seed untuk relasi Laporan
  const seededPelapor = await prisma.user.findUnique({ where: { email: pelaporEmail } });
  const seededTeknisi = await prisma.user.findUnique({ where: { email: teknisiEmail } });

  // 6. Seed Data Laporan Fasilitas FT UNJ (sinkron lintas semua role)
  const initialLaporan = [
    {
      id: 'LAP-2026-001',
      judul: 'AC Ruang Kuliah 402 Tidak Dingin',
      kategori: 'Elektrikal',
      gedung: 'Dewi Sartika',
      lantai: 'Lantai 4',
      ruang: 'R. 402 Lt. 4',
      lokasi: 'Gedung Dewi Sartika, R. 402',
      deskripsi:
        'Unit AC mengeluarkan suara bising dan hanya menghembuskan angin biasa tanpa pendingin.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Ahmad Fauzi',
      pelapor_email: pelaporEmail,
      pelapor_telepon: '081234567890',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Budi Santoso, S.T.',
      status: 'DALAM_PERBAIKAN',
      prioritas: 'Sedang',
      tanggal: '2026-10-23',
      catatan_teknisi: 'Pemeriksaan tekanan freon dan pembersihan filter indoor sedang dilakukan.'
    },
    {
      id: 'LAP-2026-002',
      judul: 'Lampu LED Koridor Lt. 2 Mati Total',
      kategori: 'Elektrikal',
      gedung: 'Bung Hatta',
      lantai: 'Lantai 2',
      ruang: 'Koridor Barat Lt. 2',
      lokasi: 'Gedung Bung Hatta, Koridor Barat',
      deskripsi:
        'Tiga titik lampu downlight mati sehingga koridor menuju lab bahasa menjadi gelap.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Siti Rahmawati',
      pelapor_email: 'siti.rahma@unj.ac.id',
      pelapor_telepon: '081398765432',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Budi Santoso, S.T.',
      status: 'SELESAI',
      prioritas: 'Tinggi',
      tanggal: '2026-10-22',
      catatan_teknisi:
        'Penggantian ballast dan lampu LED panel 18W selesai dilakukan. Kondisi menyala normal.',
      feedback_rating: 5,
      feedback_komentar:
        'Penanganan sangat cepat dan koridor kembali terang. Terima kasih tim Sarpras FT UNJ!',
      feedback_tanggal: '2026-10-22'
    },
    {
      id: 'LAP-2026-003',
      judul: 'Kran Air Wastafel Toilet Pria Bocor',
      kategori: 'Plumbing / Sanitasi',
      gedung: 'Gedung L FT UNJ',
      lantai: 'Lantai 1',
      ruang: 'Toilet Sayap Timur Lt. 1',
      lokasi: 'Gedung L FT UNJ, Toilet Timur Lt. 1',
      deskripsi:
        'Kran wastafel nomor 2 patah di bagian leher sehingga air mengucur terus menerus.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Ahmad Fauzi',
      pelapor_email: pelaporEmail,
      pelapor_telepon: '081234567890',
      teknisi_id: null,
      teknisi_nama: 'Belum ditugaskan',
      status: 'MENUNGGU_VERIFIKASI',
      prioritas: 'Tinggi',
      tanggal: '2026-10-24'
    },
    {
      id: 'LAP-2026-004',
      judul: 'Proyektor LCD Ruang 301 Tidak Menampilkan Gambar',
      kategori: 'Elektrikal',
      gedung: 'Ki Hajar Dewantara',
      lantai: 'Lantai 3',
      ruang: 'R. 301 Lt. 3',
      lokasi: 'Gedung Ki Hajar Dewantara, R. 301',
      deskripsi:
        'Kabel HDMI sudah terpasang dengan benar tetapi proyektor tetap menampilkan No Signal dan lampu indikator berkedip merah.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Dr. Rina Kusuma',
      pelapor_email: 'rina.kusuma@unj.ac.id',
      pelapor_telepon: '081211223344',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Budi Santoso, S.T.',
      status: 'MENUNGGU_PERSETUJUAN',
      prioritas: 'Tinggi',
      tanggal: '2026-10-21',
      catatan_teknisi:
        'Modul lampu proyektor telah diganti dan kabel HDMI baru dipasang. Menunggu verifikasi akhir.'
    },
    {
      id: 'LAP-2026-005',
      judul: 'Plafon Gypsum Rembes Air Hujan di Lab Elektro',
      kategori: 'Bangunan & Fasilitas Kelas',
      gedung: 'Lab & Bengkel Teknik Elektro & Mesin FT',
      lantai: 'Lantai 2',
      ruang: 'Lab Elektronika Dasar',
      lokasi: 'Lab & Bengkel FT, Lab Elektronika Dasar',
      deskripsi:
        'Terdapat rembesan air hujan di atas meja praktikum 4 yang berisiko mengenai peralatan ukur elektronik.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Ahmad Fauzi',
      pelapor_email: pelaporEmail,
      pelapor_telepon: '081234567890',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Budi Santoso, S.T.',
      status: 'SELESAI',
      prioritas: 'Darurat',
      tanggal: '2026-10-19',
      catatan_teknisi:
        'Talang atap sudah ditambal waterproofing dan 2 lembar plafon gypsum telah diganti baru.',
      feedback_rating: 5,
      feedback_komentar:
        'Alhamdulillah langsung ditangani sebelum hujan deras berikutnya. Peralatan lab aman.',
      feedback_tanggal: '2026-10-20'
    },
    {
      id: 'LAP-2026-006',
      judul: 'Saluran Drainase Area Parkir Tersumbat',
      kategori: 'Dampak Lingkungan',
      gedung: 'Musholla & Area Parkir FT UNJ',
      lantai: 'Lantai Dasar',
      ruang: 'Parkir Motor Selatan',
      lokasi: 'Area Parkir Selatan FT UNJ',
      deskripsi:
        'Air hujan tergenang hingga setinggi mata kaki karena selokan tersumbat daun kering dan sampah plastik.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Dimas Pratama',
      pelapor_email: 'dimas.pratama@mhs.unj.ac.id',
      pelapor_telepon: '081566778899',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Rudi Hartono',
      status: 'SELESAI',
      prioritas: 'Sedang',
      tanggal: '2026-10-18',
      catatan_teknisi:
        'Pembersihan endapan lumpur dan pemasangan saringan grill besi pada saluran drainase selesai.',
      feedback_rating: 4,
      feedback_komentar: 'Air sudah surut dan area parkir jauh lebih nyaman saat hujan.',
      feedback_tanggal: '2026-10-19'
    },
    {
      id: 'LAP-2026-007',
      judul: 'Engsel Pintu Utama Ruang Seminar Lepas',
      kategori: 'Bangunan & Fasilitas Kelas',
      gedung: 'Gedung L FT UNJ',
      lantai: 'Lantai 2',
      ruang: 'Ruang Seminar FT Lt. 2',
      lokasi: 'Gedung L FT UNJ, Ruang Seminar Lt. 2',
      deskripsi:
        'Door closer dan engsel bagian atas kendur sehingga pintu sulit ditutup dan menimbulkan bunyi keras.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Ahmad Fauzi',
      pelapor_email: pelaporEmail,
      pelapor_telepon: '081234567890',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Budi Santoso, S.T.',
      status: 'DITUGASKAN',
      prioritas: 'Sedang',
      tanggal: '2026-10-24'
    },
    {
      id: 'LAP-2026-008',
      judul: 'Stop Kontak Dinding Meja Dosen Berbau Hangus',
      kategori: 'Elektrikal',
      gedung: 'Dewi Sartika',
      lantai: 'Lantai 3',
      ruang: 'R. 305 Lt. 3',
      lokasi: 'Gedung Dewi Sartika, R. 305',
      deskripsi:
        'Stop kontak di dekat podium dosen mengeluarkan percikan kecil saat adaptor laptop dicolokkan.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Ahmad Fauzi',
      pelapor_email: pelaporEmail,
      pelapor_telepon: '081234567890',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Budi Santoso, S.T.',
      status: 'SELESAI',
      prioritas: 'Darurat',
      tanggal: '2026-10-17',
      catatan_teknisi:
        'Stop kontak dan kabel fasa yang meleleh sudah diganti baru dengan standar SNI.',
      feedback_rating: 5,
      feedback_komentar: 'Respon darurat sangat sigap! Kurang dari 2 jam sudah aman digunakan.',
      feedback_tanggal: '2026-10-17'
    },
    {
      id: 'LAP-2026-009',
      judul: 'Pompa Air Tandon Musholla Tidak Otomatis Mati',
      kategori: 'Plumbing / Sanitasi',
      gedung: 'Musholla & Area Parkir FT UNJ',
      lantai: 'Lantai Dasar',
      ruang: 'Area Wudhu Musholla FT',
      lokasi: 'Musholla FT UNJ, Area Wudhu',
      deskripsi:
        'Air meluber dari tandon atas karena pelampung otomatis (radar) sepertinya rusak.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Ahmad Fauzi',
      pelapor_email: pelaporEmail,
      pelapor_telepon: '081234567890',
      teknisi_id: seededTeknisi?.id ?? null,
      teknisi_nama: 'Budi Santoso, S.T.',
      status: 'DALAM_PERBAIKAN',
      prioritas: 'Tinggi',
      tanggal: '2026-10-23',
      catatan_teknisi: 'Penggantian pelampung radar otomatis sedang dikerjakan.'
    },
    {
      id: 'LAP-2026-010',
      judul: 'Permintaan Pemasangan Karpet Pribadi di Koridor',
      kategori: 'Bangunan & Fasilitas Kelas',
      gedung: 'Bung Hatta',
      lantai: 'Lantai 1',
      ruang: 'Lobby Utama',
      lokasi: 'Gedung Bung Hatta, Lobby Utama',
      deskripsi: 'Usulan pemasangan karpet hias di area koridor umum untuk acara non-resmi.',
      pelapor_id: seededPelapor?.id ?? null,
      pelapor_nama: 'Nadia Putri',
      pelapor_email: 'nadia.putri@mhs.unj.ac.id',
      pelapor_telepon: '081712345678',
      teknisi_id: null,
      teknisi_nama: 'Belum ditugaskan',
      status: 'DITOLAK',
      prioritas: 'Rendah',
      tanggal: '2026-10-16',
      catatan_pimpinan:
        'Di luar cakupan perbaikan sarana prasarana. Silakan ajukan peminjaman ruang melalui Subbagian Umum.',
      alasan_penolakan: 'Di luar cakupan perbaikan sarana prasarana.'
    }
  ];

  for (let i = 0; i < initialLaporan.length; i++) {
    const item = initialLaporan[i];
    const ts = BigInt(now - (initialLaporan.length - i) * 3600_000);
    await prisma.laporan.upsert({
      where: { id: item.id },
      update: {},
      create: {
        ...item,
        created_at: ts,
        updated_at: ts
      }
    });
  }
  console.log(`✓ ${initialLaporan.length} Laporan Fasilitas seeded!`);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

