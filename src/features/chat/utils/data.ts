import type { Conversation, ChatRole } from './types';

export const adminConversations: Conversation[] = [
  {
    id: 'teknisi-hvac',
    name: 'Bambang Supriyanto (Teknisi HVAC)',
    title: 'Penanganan AC Lab Komputer FT',
    status: 'online',
    unread: 2,
    initials: 'BS',
    messages: [
      {
        id: 'hvac-1',
        sender: 'contact',
        author: 'Bambang',
        text: 'Selamat pagi Pak Admin Sarpras, laporan tiket #UNJ-204 terkait AC tidak dingin di Lab Komputer Gedung R sudah kami lakukan inspeksi fisik.',
        timestamp: '10:02'
      },
      {
        id: 'hvac-2',
        sender: 'user',
        author: 'Anda',
        text: 'Terima kasih respons cepatnya Pak Bambang. Apa kendala utamanya dan berapa estimasi waktu perbaikannya?',
        timestamp: '10:05'
      },
      {
        id: 'hvac-3',
        sender: 'contact',
        author: 'Bambang',
        text: 'Kompresor outdoor mengalami overheating karena filter tersumbat dan freon kurang. Butuh waktu sekitar 1,5 jam untuk flushing filter dan isi freon R410A. Setelah itu lab bisa kembali digunakan untuk perkuliahan.',
        timestamp: '10:08'
      }
    ],
    quickReplies: [
      'Baik Pak Bambang, silakan lanjutkan pengerjaan.',
      'Mohon lampirkan foto bukti selesai di tiket ya.',
      'Bagaimana kondisi stop kontak di ruangan itu juga?'
    ],
    autoReplies: [
      'Siap laksanakan Pak Admin. Pekerjaan langsung kami kerjakan sekarang bersama tim teknisi.',
      'Tentu Pak, foto fisik sebelum dan sesudah perbaikan serta kartu kontrol AC akan kami lampirkan di tiket.',
      'Stop kontak meja praktikum sudah kami cek sekalian tadi, semuanya aman dan tegangan stabil 220V.'
    ]
  },
  {
    id: 'disposisi-pimpinan',
    name: 'Prof. Dr. Hendra (Pimpinan - WR II)',
    title: 'Disposisi Evaluasi Pemeliharaan Kampus',
    status: 'online',
    unread: 0,
    initials: 'PH',
    messages: [
      {
        id: 'pimpinan-1',
        sender: 'user',
        author: 'Anda',
        text: 'Selamat pagi Prof. Hendra, izin melaporkan rekap semester ini: dari 1.248 laporan masuk, 1.186 telah selesai ditangani dengan tingkat kepuasan 95%.',
        timestamp: '09:15'
      },
      {
        id: 'pimpinan-2',
        sender: 'contact',
        author: 'Prof. Hendra',
        text: 'Terima kasih laporannya. Terkait pemeliharaan lift utama di Gedung Dewi Sartika yang sempat mengalami kendala sensor kemarin, bagaimana statusnya?',
        timestamp: '09:18'
      },
      {
        id: 'pimpinan-3',
        sender: 'user',
        author: 'Anda',
        text: 'Sudah dilakukan perbaikan oleh teknisi bersama pihak vendor tadi pagi pukul 08.00 WIB. Sensor pintu telah diganti baru dan lift sudah normal beroperasi melayani civitas.',
        timestamp: '09:22'
      },
      {
        id: 'pimpinan-4',
        sender: 'contact',
        author: 'Prof. Hendra',
        text: 'Kerja bagus tim Sarpras. Pastikan seluruh jadwal pengecekan genset cadangan dan sound system aula siap menjelang acara Wisuda dan Dies Natalis ya.',
        timestamp: '09:25'
      }
    ],
    quickReplies: [
      'Siap Prof, pengecekan genset dijadwalkan besok.',
      'Laporan audit kelistrikan Gedung L FT juga sudah siap.',
      'Bahan paparan rapat pimpinan sudah kami susun.'
    ],
    autoReplies: [
      'Baik, terima kasih atas kerja keras tim Sarpras FT UNJ. Terus jaga komitmen pelayanan prima untuk civitas akademika.',
      'Bagus, sertakan juga rekap kebutuhan logistik cadangan untuk semester genap di rapat hari Senin.',
      'Terima kasih, nanti kita bahas bersama para Dekan saat agenda rapat koordinasi pimpinan.'
    ]
  },
  {
    id: 'superadmin-logistik',
    name: 'Rian Prasetya (Super Admin Logistik)',
    title: 'Pengadaan Sparepart & Logistik Kampus',
    status: 'offline',
    unread: 1,
    initials: 'RP',
    messages: [
      {
        id: 'logistik-1',
        sender: 'contact',
        author: 'Rian',
        text: 'Halo rekan admin, stok lampu LED tubular 18W dan keran wastafel di gudang sentral Kampus A tersisa 12 unit setelah perbaikan Gedung L FT UNJ kemarin.',
        timestamp: 'Kemarin'
      },
      {
        id: 'logistik-2',
        sender: 'user',
        author: 'Anda',
        text: 'Sudah kami ajukan form PO pengadaan tambahan 100 unit lampu LED dan 50 keran air ke PPK, sudah ditandatangani sore tadi.',
        timestamp: 'Kemarin'
      }
    ],
    quickReplies: [
      'Kapan estimasi logistik tiba di gudang kampus?',
      'Tolong prioritaskan distribusi ke Gedung L FT juga.',
      'Bagaimana ketersediaan stok kabel NYM 3x2.5mm?'
    ],
    autoReplies: [
      'Barang dijadwalkan tiba besok pagi pukul 09.30 WIB dari penyedia, nanti tim gudang langsung buat berita acara serah terima.',
      'Siap, 30 unit lampu LED dan 15 keran air langsung kami alokasikan untuk gudang Sarpras Gedung L FT Kampus A.',
      'Stok kabel NYM masih ada 4 rol di gudang utama, masih mencukupi untuk penanganan instalasi 2 pekan ke depan.'
    ]
  }
];

export const teknisiConversations: Conversation[] = [
  {
    id: 'koordinator-sarpras',
    name: 'Pak Agus (Koordinator Sarpras Sarpras FT UNJ)',
    title: 'Disposisi Pekerjaan & Pengambilan Material',
    status: 'online',
    unread: 1,
    initials: 'AS',
    messages: [
      {
        id: 'tek-koor-1',
        sender: 'contact',
        author: 'Pak Agus',
        text: 'Selamat siang Mas Budi, tiket #LAP-2026-006 terkait stop kontak korsleting di Lab Komputer & STI Gedung L FT R.301 sudah disurvei?',
        timestamp: '11:15'
      },
      {
        id: 'tek-koor-2',
        sender: 'user',
        author: 'Anda',
        text: 'Siap Pak Agus, tadi sudah saya inspeksi fisik. Soket stop kontak terbakar dan kabel butuh isolasi ulang. Saya sedang butuh kabel NYM 3x2.5mm sekitar 5 meter dan stop kontak broco baru dari gudang.',
        timestamp: '11:20'
      },
      {
        id: 'tek-koor-3',
        sender: 'contact',
        author: 'Pak Agus',
        text: 'Baik, form bon material sudah saya approve di sistem. Silakan langsung ambil ke gudang sentral Kampus A dengan Mas Rian ya.',
        timestamp: '11:24'
      }
    ],
    quickReplies: [
      'Baik Pak Agus, saya meluncur ambil material sekarang.',
      'Estimasi selesai perbaikan sekitar pukul 15.00 WIB.',
      'Foto dokumentasi sebelum dan sesudah akan saya upload di tiket.'
    ],
    autoReplies: [
      'Siap Mas Budi, utamakan keselamatan kerja dan pastikan saklar MCB utama diturunkan sebelum instalasi.',
      'Bagus, segera selesaikan dan ubah status menjadi Selesai agar ruangan bisa dipakai rapat sore ini.',
      'Terima kasih Mas Budi, jangan lupa tanda tangan berita acara serah terima pekerjaan ya.'
    ]
  },
  {
    id: 'pelapor-civitas',
    name: 'Ahmad Fauzi (Pelapor - Sivitas UNJ)',
    title: 'Tiket #LAP-2026-008 AC Bocor Gedung Bung Hatta',
    status: 'online',
    unread: 0,
    initials: 'AF',
    messages: [
      {
        id: 'tek-pel-1',
        sender: 'user',
        author: 'Anda',
        text: 'Selamat siang Mas Ahmad, saya Budi dari Teknisi Subbagian Umum & Sarana Prasarana FT UNJ yang menangani laporan AC bocor di R.104 Gedung Bung Hatta. Apakah saat ini ruangannya bisa diakses?',
        timestamp: '10:45'
      },
      {
        id: 'tek-pel-2',
        sender: 'contact',
        author: 'Ahmad Fauzi',
        text: 'Selamat siang Pak Budi. Ruangannya baru saja selesai dipakai kuliah jam ke-3 tadi, jadi saat ini kosong dan tidak terkunci. Bisa langsung masuk Pak.',
        timestamp: '10:48'
      },
      {
        id: 'tek-pel-3',
        sender: 'user',
        author: 'Anda',
        text: 'Baik Mas Ahmad, terima kasih infonya. Saya bersama tim langsung menuju ke lokasi membawa peralatan vakum drainase.',
        timestamp: '10:50'
      }
    ],
    quickReplies: [
      'Pembersihan saluran pembuangan AC sudah selesai Mas.',
      'Ruangan sudah bersih dan AC sudah dingin normal kembali.',
      'Mohon bantuannya untuk memberikan ulasan bintang di aplikasi ya Mas.'
    ],
    autoReplies: [
      'Terima kasih banyak atas penanganannya yang sangat cepat Pak Budi!',
      'Alhamdulillah, ruangannya jadi nyaman lagi buat kuliah nanti sore.',
      'Tentu Pak, saya berikan rating bintang 5 atas respon cepat dan hasil kerjanya!'
    ]
  },
  {
    id: 'rekan-teknisi',
    name: 'Bambang Supriyanto (Rekan Teknisi Mekanikal)',
    title: 'Koordinasi Pengecekan Genset Utama Kampus A',
    status: 'offline',
    unread: 0,
    initials: 'BS',
    messages: [
      {
        id: 'tek-rek-1',
        sender: 'contact',
        author: 'Bambang',
        text: 'Halo Bud, nanti setelah kelar di Lab Teknik Elektro FT, tolong bantu aku cek panel otomatis ATS genset Gedung L FT ya. Indikator baterai ada kedip-kedip.',
        timestamp: '09:30'
      },
      {
        id: 'tek-rek-2',
        sender: 'user',
        author: 'Anda',
        text: 'Siap Mas Bambang, perkiraan jam 14.30 setelah kelar stop kontak R.301 aku langsung gabung ke gardu genset.',
        timestamp: '09:35'
      }
    ],
    quickReplies: [
      'Perlu aku bawakan multimeter digital dan tang ampere Mas?',
      'Aki cadangan 12V di gudang mekanikal masih aman kan stoknya?',
      'Kabari kalau ada kendala mendesak duluan Mas.'
    ],
    autoReplies: [
      'Boleh Bud, tolong bawa multimeter digital dan obeng set isolasi ya.',
      'Aki cadangan masih ada 2 unit standby di rak bengkel mekanikal.',
      'Aman Bud, aku mulai bersihkan terminal kabel kutub baterainya dulu.'
    ]
  }
];

export const pimpinanConversations: Conversation[] = [
  {
    id: 'kepala-subbag-sarpras',
    name: 'Ir. H. Rachmat, M.T. (Kepala Biro Sarpras FT UNJ)',
    title: 'Laporan Eksekutif SLA & Kesiapan Fasilitas Kampus',
    status: 'online',
    unread: 1,
    initials: 'RM',
    messages: [
      {
        id: 'pim-sarpras-1',
        sender: 'user',
        author: 'Anda',
        text: 'Pak Rachmat, bagaimana rekapitulasi penyelesaian laporan kerusakan fasilitas minggu ini menjelang agenda Akreditasi dan Wisuda?',
        timestamp: '08:40'
      },
      {
        id: 'pim-sarpras-2',
        sender: 'contact',
        author: 'Ir. Rachmat',
        text: 'Izin melaporkan Prof, tingkat penyelesaian tepat waktu minggu ini mencapai 96.2%. Dari 34 laporan yang masuk, 32 tiket telah selesai dikerjakan tuntas. 2 laporan lainnya terkait penggantian sparepart modul elevator sedang tahap uji beban bersama vendor.',
        timestamp: '08:45'
      },
      {
        id: 'pim-sarpras-3',
        sender: 'user',
        author: 'Anda',
        text: 'Sangat baik. Pastikan kelayakan genset cadangan dan sound system di Gedung Serbaguna juga sudah dilakukan simulasi beban penuh.',
        timestamp: '08:50'
      },
      {
        id: 'pim-sarpras-4',
        sender: 'contact',
        author: 'Ir. Rachmat',
        text: 'Siap Prof, simulasi beban genset 500 kVA sudah dijadwalkan hari Jumat ini bersama tim mekanikal elektrikal Sarpras FT UNJ.',
        timestamp: '08:55'
      }
    ],
    quickReplies: [
      'Bagus, laporkan segera setelah uji beban selesai.',
      'Sertakan matriks efisiensi penanganan ini pada rapat pimpinan.',
      'Bagaimana ketersediaan stok material vital triwulan ini?'
    ],
    autoReplies: [
      'Siap Prof, laporan tertulis dan dokumentasi pengujian akan segera kami serahkan ke meja Bapak.',
      'Bahan paparan infografis sudah disiapkan oleh tim analitik untuk agenda rapat evaluasi pimpinan.',
      'Stok material vital aman terkendali, realisasi penyerapan anggaran pemeliharaan berada di angka 72%.'
    ]
  },
  {
    id: 'perencanaan-anggaran',
    name: 'Dr. Sofia Ramadhani (Kabag Perencanaan Sarpras)',
    title: 'Telaah Usulan Retrofit Tata Udara Hemat Energi',
    status: 'online',
    unread: 0,
    initials: 'SR',
    messages: [
      {
        id: 'pim-ang-1',
        sender: 'contact',
        author: 'Dr. Sofia',
        text: 'Selamat siang Prof, usulan telaah retrofit AC hemat energi (inverter) untuk gedung kuliah Dewi Sartika sudah selesai kami sinkronkan dengan pagu RKAT.',
        timestamp: '10:15'
      },
      {
        id: 'pim-ang-2',
        sender: 'user',
        author: 'Anda',
        text: 'Berapa proyeksi penghematan konsumsi listrik dan durasi pelaksanaannya Bu Sofia?',
        timestamp: '10:20'
      },
      {
        id: 'pim-ang-3',
        sender: 'contact',
        author: 'Dr. Sofia',
        text: 'Hasil perhitungan menunjukkan efisiensi daya listrik hingga 28.5% per tahun dengan estimasi pengembalian investasi (ROI) 2.5 tahun. Pelaksanaan pengerjaan ditargetkan 2 pekan tanpa mengganggu aktivitas kuliah.',
        timestamp: '10:25'
      }
    ],
    quickReplies: [
      'Setujui usulan ini, lanjutkan ke tahap penetapan PPK.',
      'Prioritaskan lantai 3 dan 4 yang paling padat jadwal kuliah.',
      'Pastikan jadwal pengerjaan dilakukan di luar jam kuliah.'
    ],
    autoReplies: [
      'Siap laksanakan Prof, nota dinas persetujuan pengadaan segera kami ajukan ke Kuasa Pengguna Anggaran (KPA).',
      'Ruang kuliah lantai 3 dan 4 sudah kami tetapkan sebagai prioritas klaster pertama sesuai arahan Bapak.',
      'Jadwal teknisi sudah diatur pengerjaannya pada akhir pekan (Sabtu-Minggu) dan malam hari.'
    ]
  },
  {
    id: 'ketua-spi',
    name: 'Drs. Heru Wibowo, Ak. (Ketua SPI UNJ)',
    title: 'Hasil Pengawasan Kepatuhan K3 & Sarana Kampus',
    status: 'offline',
    unread: 0,
    initials: 'HW',
    messages: [
      {
        id: 'pim-spi-1',
        sender: 'contact',
        author: 'Drs. Heru',
        text: 'Selamat pagi Prof, hasil audit kepatuhan sarana proteksi kebakaran (APAR) dan rambu jalur evakuasi di seluruh kampus UNJ secara umum menunjukkan kepatuhan 98%.',
        timestamp: 'Kemarin'
      },
      {
        id: 'pim-spi-2',
        sender: 'user',
        author: 'Anda',
        text: 'Terima kasih Pak Heru atas laporannya. Apakah ada rekomendasi perbaikan spesifik pada gedung-gedung bertingkat tinggi?',
        timestamp: 'Kemarin'
      },
      {
        id: 'pim-spi-3',
        sender: 'contact',
        author: 'Drs. Heru',
        text: 'Ada catatan minor pada engsel pintu darurat otomatis (door closer) di lantai 6 Gedung Ki Hajar Dewantara yang perlu disetel ulang agar menutup sempurna saat kondisi darurat.',
        timestamp: 'Kemarin'
      }
    ],
    quickReplies: [
      'Sudah saya instruksikan teknisi Sarpras FT UNJ untuk tindak lanjut 1x24 jam.',
      'Terima kasih atas temuan audit yang presisi dan konstruktif.',
      'Tolong masukkan evaluasi K3 dalam laporan triwulanan universitas.'
    ],
    autoReplies: [
      'Terima kasih banyak Prof atas respon cepat pimpinan. Tim SPI akan memantau penyelesaiannya di lapangan.',
      'Sama-sama Prof, demi menjaga keselamatan dan rasa aman seluruh sivitas akademika Universitas Negeri Jakarta.',
      'Siap Prof, hasil evaluasi lengkap akan disertakan pada buku laporan tahunan tata kelola sarana prasarana.'
    ]
  }
];

export const pelaporConversations: Conversation[] = [
  {
    id: 'helpdesk-sarpras',
    name: 'Helpdesk Subbagian Umum & Sarana Prasarana FT UNJ (Layanan Sivitas)',
    title: 'Pusat Layanan Aduan & Verifikasi Fasilitas',
    status: 'online',
    unread: 1,
    initials: 'HB',
    messages: [
      {
        id: 'pel-help-1',
        sender: 'user',
        author: 'Anda',
        text: 'Halo selamat siang, saya ingin menanyakan progres tiket laporan #LAP-2026-008 terkait saluran AC bocor di Gedung Bung Hatta R.104.',
        timestamp: '10:30'
      },
      {
        id: 'pel-help-2',
        sender: 'contact',
        author: 'Helpdesk Sarpras FT UNJ',
        text: 'Halo Mas Ahmad Fauzi! Laporan Anda telah diverifikasi dan didisposisikan kepada Teknisi Budi Santoso. Teknisi sudah dalam perjalanan menuju lokasi pengerjaan.',
        timestamp: '10:33'
      },
      {
        id: 'pel-help-3',
        sender: 'user',
        author: 'Anda',
        text: 'Terima kasih informasinya. Apakah perlu ada perwakilan mahasiswa yang mendampingi di ruangan?',
        timestamp: '10:35'
      },
      {
        id: 'pel-help-4',
        sender: 'contact',
        author: 'Helpdesk Sarpras FT UNJ',
        text: 'Tidak perlu Mas Ahmad, selama ruangan tidak terkunci teknisi kami dapat langsung melakukan pembersihan dan pengecekan pipa drainase.',
        timestamp: '10:38'
      }
    ],
    quickReplies: [
      'Terima kasih atas informasinya yang sangat cepat!',
      'Berapa lama estimasi pengerjaannya ya?',
      'Bagaimana jika nanti sore ada kendala lanjutan?'
    ],
    autoReplies: [
      'Senang melayani Anda! Kami berkomitmen menjaga kenyamanan sarana pembelajaran kampus UNJ.',
      'Estimasi pengerjaan berkisar 30-45 menit. Setelah selesai, status tiket akan berubah menjadi Selesai.',
      'Jika ada kendala lanjutan, Anda bisa membalas chat ini atau membuat tiket pemantauan baru di portal.'
    ]
  },
  {
    id: 'teknisi-budi',
    name: 'Budi Santoso (Teknisi Penanganan)',
    title: 'Koordinasi Lapangan Tiket #LAP-2026-008',
    status: 'online',
    unread: 0,
    initials: 'BS',
    messages: [
      {
        id: 'pel-tek-1',
        sender: 'contact',
        author: 'Pak Budi',
        text: 'Selamat siang Mas Ahmad Fauzi, saya Teknisi Budi dari Sarpras FT UNJ. Saya sudah di depan R.104 Bung Hatta untuk penanganan AC bocor.',
        timestamp: '11:00'
      },
      {
        id: 'pel-tek-2',
        sender: 'user',
        author: 'Anda',
        text: 'Halo Pak Budi, silakan langsung masuk pak. Pintu tidak terkunci.',
        timestamp: '11:02'
      },
      {
        id: 'pel-tek-3',
        sender: 'contact',
        author: 'Pak Budi',
        text: 'Siap Mas, sedang kami tangani sekarang ya.',
        timestamp: '11:05'
      }
    ],
    quickReplies: [
      'Terima kasih banyak Pak Budi, mohon bantuannya.',
      'AC sebelah barat yang menetes ya Pak.',
      'Pengerjaan sudah tuntas Pak?'
    ],
    autoReplies: [
      'Sama-sama Mas, pipa buangannya tadi tersumbat endapan debu, sudah kami semprot bersih dan tes aliran air lancar.',
      'Betul Mas, unit sebelah barat sudah kami isolasi ulang jalur pipanya dan sekarang sudah dingin kering.',
      'Sudah beres Mas! Ruangan sudah kami rapikan kembali dan siap dipakai kuliah. Terima kasih banyak.'
    ]
  }
];

export const roleConversationsMap: Record<ChatRole, Conversation[]> = {
  admin: adminConversations,
  teknisi: teknisiConversations,
  pimpinan: pimpinanConversations,
  pelapor: pelaporConversations
};

// Export initialConversations for backward compatibility
export const initialConversations = adminConversations;
