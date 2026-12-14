import {
  REPORT_STATUS_LIST,
  type StatusLaporan,
  type StatusHistoryEntry
} from '@/lib/constants/report-status';

export type { StatusLaporan, StatusHistoryEntry };
export type KategoriLaporan =
  | 'Elektrikal'
  | 'Plumbing / Sanitasi'
  | 'Bangunan & Fasilitas Kelas'
  | 'Dampak Lingkungan';

export type GedungKampus =
  | 'Gedung L FT UNJ'
  | 'Dewi Sartika'
  | 'Ki Hajar Dewantara'
  | 'Bung Hatta'
  | 'Lab & Bengkel Teknik Elektro & Mesin FT'
  | 'Musholla & Area Parkir FT UNJ';

export interface LaporanItem {
  id: string;
  judul: string;
  kategori: KategoriLaporan;
  gedung: GedungKampus;
  lantai?: string;
  ruang: string;
  lokasi: string;
  deskripsi: string;
  pelaporNama: string;
  pelaporEmail: string;
  pelaporTelepon: string;
  teknisiNama: string;
  status: StatusLaporan;
  tanggal: string;
  prioritas?: 'Rendah' | 'Sedang' | 'Tinggi' | 'Darurat';
  fotoUrl?: string;
  fotoPengerjaanUrl?: string;
  catatanTeknisi?: string;
  catatanPimpinan?: string;
  alasanPenolakan?: string;
  statusHistory?: StatusHistoryEntry[];
  feedback?: {
    rating: number;
    komentar: string;
    tanggal: string;
  };
}

export const DAFTAR_GEDUNG: GedungKampus[] = [
  'Gedung L FT UNJ',
  'Dewi Sartika',
  'Ki Hajar Dewantara',
  'Bung Hatta',
  'Lab & Bengkel Teknik Elektro & Mesin FT',
  'Musholla & Area Parkir FT UNJ'
];

export const DAFTAR_KATEGORI: KategoriLaporan[] = [
  'Elektrikal',
  'Plumbing / Sanitasi',
  'Bangunan & Fasilitas Kelas',
  'Dampak Lingkungan'
];

export const DAFTAR_STATUS: StatusLaporan[] = REPORT_STATUS_LIST;

export type KetersediaanTeknisi = 'Tersedia' | 'Sedang Bertugas' | 'Tidak Tersedia';

export interface TeknisiMasterItem {
  id: string;
  nama: string;
  spesialisasi: string;
  ketersediaan: KetersediaanTeknisi;
  tugasAktif: number;
}

export const TEKNISI_MASTER: TeknisiMasterItem[] = [
  {
    id: 'TEK-01',
    nama: 'Budi Santoso, S.T.',
    spesialisasi: 'Elektrikal & Pendingin Ruangan',
    ketersediaan: 'Sedang Bertugas',
    tugasAktif: 2
  },
  {
    id: 'TEK-02',
    nama: 'Agus Setiawan',
    spesialisasi: 'Plumbing / Sanitasi & Air',
    ketersediaan: 'Tersedia',
    tugasAktif: 0
  },
  {
    id: 'TEK-03',
    nama: 'Hendra Wijaya',
    spesialisasi: 'Bangunan & Fasilitas Kelas',
    ketersediaan: 'Tersedia',
    tugasAktif: 1
  },
  {
    id: 'TEK-04',
    nama: 'Rudi Hartono',
    spesialisasi: 'Dampak Lingkungan & Area Luar',
    ketersediaan: 'Sedang Bertugas',
    tugasAktif: 3
  },
  {
    id: 'TEK-05',
    nama: 'Darmawan Putra',
    spesialisasi: 'Elektrikal & Jaringan Lab',
    ketersediaan: 'Tidak Tersedia',
    tugasAktif: 4
  }
];

export const MOCK_LAPORAN: LaporanItem[] = [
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
    pelaporNama: 'Ahmad Fauzi (Sivitas UNJ)',
    pelaporEmail: 'ahmad.fauzi@mhs.unj.ac.id',
    pelaporTelepon: '081234567890',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'DALAM_PERBAIKAN',
    prioritas: 'Sedang',
    tanggal: '2026-10-23',
    catatanTeknisi: 'Pemeriksaan tekanan freon dan pembersihan filter indoor sedang dilakukan.'
  },
  {
    id: 'LAP-2026-002',
    judul: 'Lampu LED Koridor Lt. 2 Mati Total',
    kategori: 'Elektrikal',
    gedung: 'Bung Hatta',
    lantai: 'Lantai 2',
    ruang: 'Koridor Barat Lt. 2',
    lokasi: 'Gedung Bung Hatta, Koridor Barat',
    deskripsi: 'Tiga titik lampu downlight mati sehingga koridor menuju lab bahasa menjadi gelap.',
    pelaporNama: 'Siti Rahmawati',
    pelaporEmail: 'siti.rahma@unj.ac.id',
    pelaporTelepon: '081398765432',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'SELESAI',
    prioritas: 'Tinggi',
    tanggal: '2026-10-22',
    catatanTeknisi:
      'Penggantian ballast dan lampu LED panel 18W selesai dilakukan. Kondisi menyala normal.',
    feedback: {
      rating: 5,
      komentar: 'Penanganan sangat cepat dan koridor kembali terang. Terima kasih tim Sarpras FT UNJ!',
      tanggal: '2026-10-22'
    }
  },
  {
    id: 'LAP-2026-003',
    judul: 'Keran Air Wastafel Toilet Pria Bocor',
    kategori: 'Plumbing / Sanitasi',
    gedung: 'Ki Hajar Dewantara',
    lantai: 'Lantai 1',
    ruang: 'Toilet Lt. 1 Samping Musholla',
    lokasi: 'Gedung Ki Hajar Dewantara, Toilet Pria Lt. 1',
    deskripsi: 'Keran wastafel patah pada gagangnya dan air terus mengalir membasahi lantai.',
    pelaporNama: 'Ahmad Fauzi (Sivitas UNJ)',
    pelaporEmail: 'ahmad.fauzi@mhs.unj.ac.id',
    pelaporTelepon: '081234567890',
    teknisiNama: 'Hendra Saputra',
    status: 'SELESAI',
    prioritas: 'Sedang',
    tanggal: '2026-10-21',
    catatanTeknisi: 'Kran diganti dengan kran putar kuningan baru dan seal pipa dirapatkan.',
    feedback: {
      rating: 4,
      komentar: 'Perbaikan rapi, air sudah tidak merembes lagi.',
      tanggal: '2026-10-22'
    }
  },
  {
    id: 'LAP-2026-004',
    judul: 'Proyektor Ruang Seminar Mati Saat Presentasi',
    kategori: 'Elektrikal',
    gedung: 'Dewi Sartika',
    lantai: 'Lantai 2',
    ruang: 'Aula Serbaguna Lt. 2',
    lokasi: 'Gedung Dewi Sartika, Aula Lt. 2',
    deskripsi: 'Proyektor overhead mendadak mati dan lampu indikator berkedip merah terus menerus.',
    pelaporNama: 'Drs. Hendro Wibowo',
    pelaporEmail: 'hendro.wibowo@unj.ac.id',
    pelaporTelepon: '081211223344',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'MENUNGGU_VERIFIKASI',
    prioritas: 'Darurat',
    tanggal: '2026-10-24'
  },
  {
    id: 'LAP-2026-005',
    judul: '10 Kursi Kuliah Sandaran Patah',
    kategori: 'Bangunan & Fasilitas Kelas',
    gedung: 'Gedung L FT UNJ',
    lantai: 'Lantai 2',
    ruang: 'R. 205 Lt. 2',
    lokasi: 'Gedung L FT UNJ, R. Kuliah 205',
    deskripsi:
      'Beberapa kursi lipat mahasiswa baud sambungannya copot sehingga tidak aman diduduki.',
    pelaporNama: 'Ahmad Fauzi (Sivitas UNJ)',
    pelaporEmail: 'ahmad.fauzi@mhs.unj.ac.id',
    pelaporTelepon: '081234567890',
    teknisiNama: 'Tim Sarpras FT UNJ',
    status: 'MENUNGGU_VERIFIKASI',
    prioritas: 'Rendah',
    tanggal: '2026-10-24'
  },
  {
    id: 'LAP-2026-006',
    judul: 'Stop Kontak Meja Dosen Konslet',
    kategori: 'Elektrikal',
    gedung: 'Lab & Bengkel Teknik Elektro & Mesin FT',
    lantai: 'Lantai 3',
    ruang: 'R. Rapat 301',
    lokasi: 'Lab Komputer & STI Gedung L FT, R. 301',
    deskripsi: 'Stop kontak mengeluarkan bau terbakar dan memicu saklar MCB turun.',
    pelaporNama: 'Rian Pratama',
    pelaporEmail: 'rian.pratama@unj.ac.id',
    pelaporTelepon: '081555667788',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'MENUNGGU_PERSETUJUAN',
    prioritas: 'Darurat',
    tanggal: '2026-10-23',
    catatanTeknisi: 'Penggantian soket colokan dan isolasi ulang jalur kabel sedang dipersiapkan.'
  },
  {
    id: 'LAP-2026-007',
    judul: 'Kabel VGA/HDMI Ruang Microteaching Rusak',
    kategori: 'Elektrikal',
    gedung: 'Ki Hajar Dewantara',
    lantai: 'Lantai 3',
    ruang: 'Lab Microteaching Lt. 3',
    lokasi: 'Gedung Ki Hajar Dewantara, R. 312',
    deskripsi:
      'Kabel input display putus di bagian pin konektor sehingga warna layar proyektor menjadi hijau.',
    pelaporNama: 'Dewi Lestari',
    pelaporEmail: 'dewi.lestari@unj.ac.id',
    pelaporTelepon: '081777889900',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'SELESAI',
    prioritas: 'Rendah',
    tanggal: '2026-10-20',
    catatanTeknisi: 'Kabel HDMI diganti dengan kabel 10m gold-plated yang baru.',
    feedback: {
      rating: 4,
      komentar: 'Kabel sudah diganti dan proyektor jernih kembali, pengerjaan cukup rapi.',
      tanggal: '2026-10-21'
    }
  },
  {
    id: 'LAP-2026-008',
    judul: 'Saluran Pembuangan AC Menetes ke Meja Mahasiswa',
    kategori: 'Elektrikal',
    gedung: 'Bung Hatta',
    lantai: 'Lantai 1',
    ruang: 'R. 104 Lt. 1',
    lokasi: 'Gedung Bung Hatta, R. 104',
    deskripsi: 'Air kondensasi AC bocor menetes ke deretan meja baris kedua dari depan.',
    pelaporNama: 'Ahmad Fauzi (Sivitas UNJ)',
    pelaporEmail: 'ahmad.fauzi@mhs.unj.ac.id',
    pelaporTelepon: '081234567890',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'SELESAI',
    prioritas: 'Sedang',
    tanggal: '2026-10-19',
    catatanTeknisi: 'Pipa pembuangan air tersumbat lendir, sudah dibersihkan dan dialirkan lancar.',
    feedback: {
      rating: 5,
      komentar: 'Langsung diperbaiki di hari yang sama, sangat responsif.',
      tanggal: '2026-10-20'
    }
  },
  {
    id: 'LAP-2026-009',
    judul: 'Lift Penumpang Barat Macet di Lantai 3',
    kategori: 'Bangunan & Fasilitas Kelas',
    gedung: 'Dewi Sartika',
    lantai: 'Lantai 3',
    ruang: 'Area Lift Barat Lt. 3',
    lokasi: 'Gedung Dewi Sartika, Lift Barat',
    deskripsi:
      'Pintu lift tidak mau terbuka penuh dan sensor interlock berbunyi alarm terus menerus.',
    pelaporNama: 'Dr. Ratna Sari, M.Pd.',
    pelaporEmail: 'ratna.sari@unj.ac.id',
    pelaporTelepon: '081298877665',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'DALAM_PERBAIKAN',
    prioritas: 'Darurat',
    tanggal: '2026-10-24',
    catatanTeknisi:
      'Regu teknisi lift sedang memeriksa inverter motor pintu dan menyetel ulang limit switch.'
  },
  {
    id: 'LAP-2026-010',
    judul: 'Pompa Pendorong Air Musholla FT UNJ Mati',
    kategori: 'Plumbing / Sanitasi',
    gedung: 'Gedung L FT UNJ',
    lantai: 'Lantai 1',
    ruang: 'Tempat Wudhu Musholla',
    lokasi: 'Musholla & Area Parkir FT UNJ, Lt. 1',
    deskripsi:
      'Debit air wudhu sangat kecil karena booster pump tidak otomatis menyala saat kran dibuka.',
    pelaporNama: 'Ahmad Fauzi (Sivitas UNJ)',
    pelaporEmail: 'ahmad.fauzi@mhs.unj.ac.id',
    pelaporTelepon: '081234567890',
    teknisiNama: 'Hendra Saputra',
    status: 'SELESAI',
    prioritas: 'Tinggi',
    tanggal: '2026-10-21',
    catatanTeknisi:
      'Otomatis pressure switch pompa telah diganti dan jalur air wudhu mengalir deras normal.',
    feedback: {
      rating: 5,
      komentar: 'Air wudhu sudah lancar kembali sebelum waktu sholat Dzuhur. Sangat membantu!',
      tanggal: '2026-10-22'
    }
  },
  {
    id: 'LAP-2026-011',
    judul: 'Audio Amplifier & Mic Dosen R. 201 Berdengung',
    kategori: 'Elektrikal',
    gedung: 'Dewi Sartika',
    lantai: 'Lantai 2',
    ruang: 'R. Kuliah 201',
    lokasi: 'Gedung Dewi Sartika, R. Kuliah FT 201 Lt. 2',
    deskripsi:
      'Sound system mengeluarkan suara dengung ground loop tajam saat wireless mic dinyalakan.',
    pelaporNama: 'Drs. Hendro Wibowo',
    pelaporEmail: 'hendro.wibowo@unj.ac.id',
    pelaporTelepon: '081211223344',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'MENUNGGU_PERSETUJUAN',
    prioritas: 'Sedang',
    tanggal: '2026-10-23',
    catatanTeknisi: 'Grounding panel audio sedang dipasang filter isolator impedansi.'
  },
  {
    id: 'LAP-2026-012',
    judul: 'Kebocoran Atap Plafon Gypsum R. Dosen',
    kategori: 'Bangunan & Fasilitas Kelas',
    gedung: 'Ki Hajar Dewantara',
    lantai: 'Lantai 4',
    ruang: 'R. Dosen Manajemen Pendidikan',
    lokasi: 'Gedung Ki Hajar Dewantara (Area FT), R. Dosen Lt. 4',
    deskripsi:
      'Air hujan merembes dari sambungan talang dak atap hingga plafon gypsum melengkung dan menetes.',
    pelaporNama: 'Dr. Bambang Irawan',
    pelaporEmail: 'bambang.irawan@unj.ac.id',
    pelaporTelepon: '081388990011',
    teknisiNama: '',
    status: 'MENUNGGU_VERIFIKASI',
    prioritas: 'Tinggi',
    tanggal: '2026-10-24'
  },
  {
    id: 'LAP-2026-013',
    judul: '15 Kursi Kuliah Lipat Baut Patah & Meja Goyang',
    kategori: 'Bangunan & Fasilitas Kelas',
    gedung: 'Bung Hatta',
    lantai: 'Lantai 3',
    ruang: 'R. 308 Lt. 3',
    lokasi: 'Gedung Bung Hatta, R. 308',
    deskripsi:
      'Baut penyangga meja lipat lepas sehingga mahasiswa kesulitan mencatat materi kuliah.',
    pelaporNama: 'Siti Rahmawati',
    pelaporEmail: 'siti.rahma@unj.ac.id',
    pelaporTelepon: '081398765432',
    teknisiNama: 'Tim Sarpras FT UNJ',
    status: 'SELESAI',
    prioritas: 'Rendah',
    tanggal: '2026-10-18',
    catatanTeknisi: '15 unit kursi telah dilas ulang dan dipasang baut pengunci baja baru.',
    feedback: {
      rating: 4,
      komentar: 'Kursi sudah kokoh kembali digunakan kuliah pagi ini.',
      tanggal: '2026-10-19'
    }
  },
  {
    id: 'LAP-2026-014',
    judul: 'Pintu Emergency Exit Lt. 2 Terjepit',
    kategori: 'Bangunan & Fasilitas Kelas',
    gedung: 'Ki Hajar Dewantara',
    lantai: 'Lantai 2',
    ruang: 'Tangga Darurat Sayap Timur',
    lokasi: 'Gedung Ki Hajar Dewantara, Tangga Darurat Timur',
    deskripsi: 'Panic bar pintu darurat macet dan kusen memuai sehingga sulit didorong keluar.',
    pelaporNama: 'Satpam Kampus (Biro Keamanan)',
    pelaporEmail: 'keamanan.a@unj.ac.id',
    pelaporTelepon: '081199887766',
    teknisiNama: 'Hendra Saputra',
    status: 'SELESAI',
    prioritas: 'Darurat',
    tanggal: '2026-10-22',
    catatanTeknisi:
      'Engsel disetel ulang, mekanisme panic bar dibersihkan dan dilumasi pelumas silikon.',
    feedback: {
      rating: 5,
      komentar: 'Jalur evakuasi darurat berfungsi sempurna dan ringan didorong. Kerja cepat!',
      tanggal: '2026-10-22'
    }
  },
  {
    id: 'LAP-2026-015',
    judul: 'AC Central Ruang Baca Utama Mati Total',
    kategori: 'Elektrikal',
    gedung: 'Gedung L FT UNJ',
    lantai: 'Lantai 2',
    ruang: 'Ruang Koleksi Skripsi & Referensi',
    lokasi: 'Lab Komputer & STI Gedung L FT, Lt. 2',
    deskripsi:
      'Suhu ruang membaca sangat pengap mencapai 31°C karena blower cassette tidak berputar.',
    pelaporNama: 'Rian Pratama',
    pelaporEmail: 'rian.pratama@unj.ac.id',
    pelaporTelepon: '081555667788',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'DALAM_PERBAIKAN',
    prioritas: 'Tinggi',
    tanggal: '2026-10-24',
    catatanTeknisi: 'Sedang dilakukan pengecekan modul PCB outdoor dan pengisian oli kompresor.'
  },
  {
    id: 'LAP-2026-016',
    judul: 'Keran Sensor Otomatis Toilet Difabel Rusak',
    kategori: 'Bangunan & Fasilitas Kelas',
    gedung: 'Gedung L FT UNJ',
    lantai: 'Lantai 1',
    ruang: 'Toilet Akses Khusus Difabel Lt. 1',
    lokasi: 'Gedung L FT UNJ, Toilet Difabel Lt. 1',
    deskripsi: 'Sensor infra merah tidak mendeteksi tangan sehingga air tidak keluar otomatis.',
    pelaporNama: 'Staff Subbagian Umum FT UNJ',
    pelaporEmail: 'kepegawaian@unj.ac.id',
    pelaporTelepon: '081288776655',
    teknisiNama: 'Hendra Saputra',
    status: 'SELESAI',
    prioritas: 'Sedang',
    tanggal: '2026-10-20',
    catatanTeknisi:
      'Baterai sensor solenoid 6V diganti baru dan katup membran dibersihkan dari kerak kapur.',
    feedback: {
      rating: 5,
      komentar:
        'Toilet difabel kembali berfungsi optimal bagi tamu dan civitas berkebutuhan khusus.',
      tanggal: '2026-10-21'
    }
  },
  {
    id: 'LAP-2026-017',
    judul: 'APAR CO2 Koridor Lab Komputer Melewati Masa Uji',
    kategori: 'Dampak Lingkungan',
    gedung: 'Lab & Bengkel Teknik Elektro & Mesin FT',
    lantai: 'Lantai 3',
    ruang: 'Koridor Depan Lab Jaringan',
    lokasi: 'Bengkel Teknik Elektro & Mesin FT, Koridor Lt. 1',
    deskripsi:
      'Tabung APAR jarum penunjuk tekanan berada di zona merah (kurang tekanan) dan segel sobek.',
    pelaporNama: 'Dewi Lestari',
    pelaporEmail: 'dewi.lestari@unj.ac.id',
    pelaporTelepon: '081777889900',
    teknisiNama: '',
    status: 'MENUNGGU_VERIFIKASI',
    prioritas: 'Tinggi',
    tanggal: '2026-10-24'
  },
  {
    id: 'LAP-2026-018',
    judul: 'Saklar Panel Daya Bengkel Elektronika Hangus',
    kategori: 'Elektrikal',
    gedung: 'Lab & Bengkel Teknik Elektro & Mesin FT',
    lantai: 'Lantai 1',
    ruang: 'Panel Box Lab Elektronika FT',
    lokasi: 'Lab & Bengkel Teknik Elektro & Mesin FT, Ruang Praktikum Lt. 1',
    deskripsi:
      'Terjadi lonjakan arus saat menghidupkan beban praktikum sehingga saklar handle meleleh.',
    pelaporNama: 'Pengelola Laboratorium FT',
    pelaporEmail: 'lab.ft@unj.ac.id',
    pelaporTelepon: '081344556677',
    teknisiNama: 'Budi Santoso (Teknisi Sarpras FT UNJ)',
    status: 'DALAM_PERBAIKAN',
    prioritas: 'Darurat',
    tanggal: '2026-10-24',
    catatanTeknisi:
      'Penggantian magnetic contactor 50A dan saklar handle heavy-duty sedang dipasang.'
  },
  {
    id: 'LAP-2026-019',
    judul: 'Kamera CCTV Gerbang Barat Hilang Sinyal',
    kategori: 'Elektrikal',
    gedung: 'Musholla & Area Parkir FT UNJ',
    lantai: 'Lantai 1',
    ruang: 'Pos Keamanan Gerbang Barat',
    lokasi: 'Musholla & Area Parkir FT UNJ, Pos Barat',
    deskripsi: 'Tampilan kamera 04 blank hitam pada monitor NVR pos jaga kampus.',
    pelaporNama: 'Koordinator Keamanan Sarpras FT UNJ',
    pelaporEmail: 'keamanan.pusat@unj.ac.id',
    pelaporTelepon: '081277889900',
    teknisiNama: '',
    status: 'MENUNGGU_VERIFIKASI',
    prioritas: 'Sedang',
    tanggal: '2026-10-24'
  },
  {
    id: 'LAP-2026-020',
    judul: 'Papan Penunjuk Arah Ruang Kelas Patah',
    kategori: 'Bangunan & Fasilitas Kelas',
    gedung: 'Musholla & Area Parkir FT UNJ',
    lantai: 'Lantai 1',
    ruang: 'Pelataran Plaza Depan',
    lokasi: 'Musholla & Area Parkir FT UNJ, Plaza Depan',
    deskripsi:
      'Tiang akrilik penunjuk arah aula dan tempat wudhu miring dan patah pada alas beton.',
    pelaporNama: 'Pengurus BEM UNJ',
    pelaporEmail: 'bem.unj@mhs.unj.ac.id',
    pelaporTelepon: '081233445566',
    teknisiNama: 'Tim Sarpras FT UNJ',
    status: 'SELESAI',
    prioritas: 'Rendah',
    tanggal: '2026-10-17',
    catatanTeknisi:
      'Base plate tiang signage dicor semen ulang dan plat akrilik baru telah dipasang rapi.',
    feedback: {
      rating: 4,
      komentar: 'Informasi arah sudah jelas kembali dibaca jamaah dan civitas.',
      tanggal: '2026-10-18'
    }
  }
];

export const DATA_PROFIL = {
  admin: {
    nama: 'Super Administrator UNJ',
    email: 'admin@unj.ac.id',
    telepon: '081299990001',
    nip: '197001011995011001',
    role: 'Super Administrator Sarpras FT UNJ',
    unit: 'Subbagian Umum & Sarana Prasarana FT UNJ',
    initials: 'SA',
    fakultas: 'Fakultas Teknik (FT) / Subbagian Umum & Sarana Prasarana FT UNJ',
    prodi: 'Pusat Kendali Operasional Sarpras FT UNJ',
    angkatan: 'Admin Sistem KALIBRA',
    statusAkun: 'SuperAdmin Aktif / Terverifikasi SIMPEG',
    bergabungSejak: '10 Januari 2018',
    jenjang: 'Administrator Sistem Utama',
    semester: 'Operasional 2025/2026',
    kampus: 'Kampus A UNJ, Rawamangun',
    dosenPA: '-',
    lokasiRutin: 'Gedung Dewi Sartika Lt. 1, Sekretariat Subbagian Umum & Sarpras FT UNJ',
    statusRegistrasi: 'ASN / Administrator Utama Sarpras FT UNJ',
    berlakuHingga: 'Aktif Permanen'
  },
  pimpinan: {
    nama: 'Prof. Dr. Ir. Hendra Gunawan, M.T.',
    email: 'pimpinan.sarpras@unj.ac.id',
    telepon: '081122334455',
    nip: '196805121993031002',
    role: 'Kepala Biro Pengelolaan Umum',
    unit: 'Subbagian Umum & Sarana Prasarana FT UNJ',
    initials: 'HG',
    fakultas: 'Subbagian Umum & Sarana Prasarana FT UNJ',
    prodi: 'Manajemen Fasilitas & Aset Kampus',
    angkatan: 'PNS 1993',
    statusAkun: 'Pegawai Aktif / Terverifikasi SIMPEG',
    bergabungSejak: '12 Maret 1993',
    jenjang: 'Pimpinan Eksekutif Kampus',
    semester: 'Masa Jabatan 2022 - 2026',
    kampus: 'Kampus A UNJ, Rawamangun',
    dosenPA: '-',
    lokasiRutin: 'Gedung Rektorat Lt. 3, Ruang Kepala Subbagian Umum & Sarpras FT UNJ',
    statusRegistrasi: 'Pegawai Negeri Sipil (PNS)',
    berlakuHingga: 'Pensiun 2038'
  },
  pelapor: {
    nama: 'Ahmad Fauzi',
    email: 'ahmad.fauzi@mhs.unj.ac.id',
    telepon: '081234567890',
    nip: '1313620001',
    role: 'Mahasiswa Aktif (Pelapor)',
    unit: 'Fakultas Teknik, Pendidikan Teknik Informatika',
    initials: 'AF',
    fakultas: 'Fakultas Teknik (FT)',
    prodi: 'Pendidikan Teknik Informatika (S1)',
    angkatan: 'Angkatan 2022',
    statusAkun: 'Mahasiswa Aktif / Terverifikasi SIAKAD',
    bergabungSejak: '1 September 2022',
    jenjang: 'Sarjana (S1 Reguler)',
    semester: 'Semester 6 (Genap 2023/2024)',
    kampus: 'Kampus A UNJ, Gedung Raden Dewi Sartika',
    dosenPA: 'Dr. Widodo, M.Kom.',
    lokasiRutin: 'Gedung Kuliah & Lab Komputer FT, Lt. 3',
    statusRegistrasi: 'Lunas UKT & KRS Disetujui',
    berlakuHingga: '31 Agustus 2026'
  },
  teknisi: {
    nama: 'Budi Santoso',
    email: 'budi.teknisi@unj.ac.id',
    telepon: '081987654321',
    nip: '198504152010121003',
    role: 'Teknisi Lapangan Sarpras FT UNJ',
    unit: 'Unit Pemeliharaan Sarpras Gedung & Mekanikal UNJ',
    initials: 'BS',
    fakultas: 'Subbagian Umum & Sarana Prasarana FT UNJ',
    prodi: 'Mekanikal & Kelistrikan Gedung Kampus',
    angkatan: 'Tenaga Teknis Sarpras FT UNJ',
    statusAkun: 'Teknisi Aktif / Terverifikasi SIMPEG',
    bergabungSejak: '15 April 2010',
    jenjang: 'Tenaga Fungsional Teknis',
    semester: 'Divisi Kelistrikan & AC',
    kampus: 'Kampus A UNJ, Workshop Sarpras FT UNJ Lt. 1',
    dosenPA: '-',
    lokasiRutin: 'Workshop Sarpras FT UNJ & Gedung Rawamangun',
    statusRegistrasi: 'ASN / Pegawai Tetap Sarpras FT UNJ',
    berlakuHingga: 'Pensiun 2045'
  }
};
