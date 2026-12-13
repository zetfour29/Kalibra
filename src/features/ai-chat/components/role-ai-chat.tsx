'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { APP_NAME } from '@/lib/brand';

export type AiRole = 'pelapor' | 'teknisi' | 'pimpinan' | 'admin';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isStreaming?: boolean;
}

interface RoleConfig {
  title: string;
  subtitle: string;
  senderName: string;
  initialMessage: string;
  placeholder: string;
  headerAction?: {
    label: string;
    url: string;
    icon: keyof typeof Icons;
  };
  suggestions: string[];
  generateAnswer: (query: string) => string;
}

const ROLE_CONFIGS: Record<AiRole, RoleConfig> = {
  pelapor: {
    title: 'Helpdesk Layanan Sivitas',
    subtitle: 'Pusat Bantuan & Panduan Pelaporan Fasilitas UNJ',
    senderName: 'Helpdesk Layanan Sarpras FT UNJ',
    initialMessage: `Halo Sivitas UNJ! Selamat datang di Helpdesk Layanan Fasilitas ${APP_NAME}.\n\nTemukan solusi cepat seputar kendala fasilitas kampus, panduan pelaporan, kategori kerusakan, estimasi waktu penanganan, serta SOP sarana prasarana UNJ.\n\nAda fasilitas kampus yang ingin Anda tanyakan atau konsultasikan hari ini?`,
    placeholder: 'Tanyakan masalah fasilitas atau cari jawaban panduan laporan...',
    headerAction: {
      label: 'Buat Laporan',
      url: '/pelapor/buat-laporan',
      icon: 'add'
    },
    suggestions: [
      'Bagaimana cara melaporkan AC bocor di kelas?',
      'Lampu ruang kuliah mati, pilih kategori apa?',
      'Berapa lama laporan saya biasanya mulai diproses?',
      'Apakah saya wajib melampirkan foto bukti kerusakan?',
      'Di mana kantor sekretariat Subbagian Umum & Sarana Prasarana FT UNJ?'
    ],
    generateAnswer: (query: string) => {
      const q = query.toLowerCase();

      if (q.includes('ac') || q.includes('dingin') || q.includes('bocor') || q.includes('hvac')) {
        return 'Untuk kendala AC atau pendingin ruangan (tidak dingin, bocor air, atau mati total):\n\n1. Kategori yang dipilih: AC / Pendingin Ruangan\n2. Tingkat Urgensi:\n   - Pilih Darurat jika air menetes ke stop kontak atau meja belajar.\n   - Pilih Sedang jika hembusan angin kurang dingin.\n3. Tips Deskripsi: Tuliskan apakah unit mengeluarkan bunyi bising, bau tidak sedap, atau tetesan air.\n4. Foto Pendukung: Disarankan memotret unit indoor dan titik tetesan air agar teknisi HVAC membawa tangga dan freon yang tepat.';
      }

      if (
        q.includes('lampu') ||
        q.includes('listrik') ||
        q.includes('stop kontak') ||
        q.includes('mcb') ||
        q.includes('konslet')
      ) {
        return 'Untuk kendala kelistrikan dan lampu ruang kuliah:\n\n1. Kategori yang dipilih: Listrik\n2. Tingkat Urgensi:\n   - Pilih Darurat jika tercium bau kabel hangus, ada percikan api, atau asap.\n   - Pilih Sedang jika hanya lampu LED padam sebagian.\n3. Keamanan: Harap jangan menyentuh stop kontak yang longgar atau kabel terbuka.\n4. Detail Lokasi: Cantumkan baris lampu atau nomor meja praktikum yang terganggu.';
      }

      if (
        q.includes('air') ||
        q.includes('toilet') ||
        q.includes('wastafel') ||
        q.includes('keran') ||
        q.includes('plumbing') ||
        q.includes('mampet')
      ) {
        return 'Untuk kendala saluran air, wastafel, dan toilet:\n\n1. Kategori yang dipilih: Plumbing / Saluran Air\n2. Tingkat Urgensi:\n   - Pilih Tinggi jika air meluap ke lantai lorong atau toilet mampet total.\n   - Pilih Sedang jika keran wastafel menetes perlahan.\n3. Detail Lokasi: Sebutkan toilet pria atau wanita, lantai gedung, dan nomor bilik toilet atau wastafel yang bermasalah.';
      }

      if (
        q.includes('proyektor') ||
        q.includes('hdmi') ||
        q.includes('audio') ||
        q.includes('layar') ||
        q.includes('sound')
      ) {
        return 'Untuk kendala perangkat proyektor, audio visual, atau kabel HDMI ruang kuliah:\n\n1. Kategori yang dipilih: Multimedia / Audio Visual\n2. Pemeriksaan Awal: Pastikan sakelar power menyala dan kabel HDMI terpasang kencang ke stop kontak atau laptop.\n3. Tingkat Urgensi: Pilih Tinggi apabila ruangan akan segera digunakan untuk perkuliahan bersama atau ujian seminar.';
      }

      if (
        q.includes('kursi') ||
        q.includes('meja') ||
        q.includes('pintu') ||
        q.includes('jendela') ||
        q.includes('kunci') ||
        q.includes('papan')
      ) {
        return 'Untuk sarana fisik ruang kuliah seperti kursi goyang, meja retak, atau kunci pintu macet:\n\n1. Kategori yang dipilih: Furniture / Mebel atau Pintu / Jendela / Kunci\n2. Tingkat Urgensi: Pilih Sedang atau Rendah.\n3. Jumlah: Tuliskan perkiraan berapa unit kursi atau meja yang perlu diperbaiki agar teknisi membawa suku cadang yang cukup.';
      }

      if (
        q.includes('lama') ||
        q.includes('respons') ||
        q.includes('proses') ||
        q.includes('sla') ||
        q.includes('waktu') ||
        q.includes('kapan')
      ) {
        return 'Setiap laporan yang masuk akan segera divalidasi oleh Subbagian Umum & Sarana Prasarana FT UNJ dan diteruskan ke teknisi terkait.\n\n- Jam Operasional Pelayanan: Senin sampai Jumat, pukul 07.30 - 16.30 WIB.\n- Laporan yang masuk di luar jam kerja atau hari libur akan diproses pada awal hari kerja berikutnya.\n- Anda dapat mengecek status penanganan secara berkala melalui menu Riwayat Laporan.';
      }

      if (
        q.includes('foto') ||
        q.includes('gambar') ||
        q.includes('lampiran') ||
        q.includes('bukti')
      ) {
        return 'Foto dokumentasi bersifat opsional namun sangat dianjurkan.\n\nManfaat melampirkan foto:\n- Mempercepat teknisi mengenali jenis kerusakan dan ukuran suku cadang.\n- Teknisi dapat langsung membawa alat kerja yang sesuai ke lokasi.\n- Format yang didukung berupa file foto JPG atau PNG maksimal 5MB.';
      }

      if (
        q.includes('kantor') ||
        q.includes('sekretariat') ||
        q.includes('lokasi bpu') ||
        q.includes('kontak') ||
        q.includes('telepon')
      ) {
        return `Sekretariat Subbagian Umum & Sarana Prasarana FT UNJ berlokasi di:\n\n- Lokasi: Gedung Dewi Sartika Lantai 1, Kampus A Rawamangun, Jl. Rawamangun Muka, Jakarta Timur.\n- Jam Layanan: Senin sampai Jumat, pukul 07.30 - 16.30 WIB.\n- Koordinasi Darurat Sarpras: Silakan ajukan laporan pengaduan fasilitas kampus via portal ${APP_NAME} ini.`;
      }

      return `Terima kasih atas pertanyaannya. Terkait kendala fasilitas tersebut, berikut panduan singkat saat membuat laporan:\n\n1. Gedung dan Lantai: Pastikan memilih nama gedung Kampus A / FT UNJ dan lantai yang sesuai.\n2. Titik Lokasi Spesifik: Berikan patokan yang jelas (misalnya: "Ruang 302 sayap kanan dekat pintu").\n3. Gejala Kerusakan: Jelaskan kendala fisik yang terlihat atau terdengar.\n4. Penetapan Prioritas: Tingkat urgensi final akan diverifikasi dan ditetapkan oleh SuperAdmin Sarpras FT UNJ.\n\nLaporan Anda akan langsung masuk ke antrean penanganan teknisi Sarpras FT UNJ ${APP_NAME}.`;
    }
  },

  teknisi: {
    title: 'Helpdesk Layanan Teknisi',
    subtitle: 'Panduan teknis perbaikan, standar K3, & penanganan kendala Sarpras FT UNJ',
    senderName: 'Helpdesk Layanan Sarpras FT UNJ',
    initialMessage: `Halo Tim Teknisi Sarpras FT UNJ! Selamat datang di Helpdesk Layanan Lapangan ${APP_NAME}.\n\nTemukan jawaban seputar panduan teknis perbaikan fasilitas kampus, standar K3, spesifikasi suku cadang, dan prosedur pemutakhiran status penanganan di lapangan.\n\nAda kendala teknis atau SOP perbaikan yang ingin Anda konsultasikan?`,
    placeholder: 'Tanyakan prosedur teknis perbaikan atau standar penanganan fasilitas...',
    headerAction: {
      label: 'Laporan Ditugaskan',
      url: '/teknisi/tugas',
      icon: 'clipboardCheck'
    },
    suggestions: [
      'SOP perbaikan MCB panel yang sering trip di gedung kuliah?',
      'Berapa tekanan standar pengisian freon AC split Daikin R32?',
      'Prosedur penanganan pipa air PVC 1 inch pecah di lantai atas?',
      'Panduan keselamatan K3 saat bekerja di ketinggian gedung?',
      'Bagaimana prosedur permohonan suku cadang ke gudang Sarpras FT UNJ?'
    ],
    generateAnswer: (query: string) => {
      const q = query.toLowerCase();

      if (
        q.includes('mcb') ||
        q.includes('trip') ||
        q.includes('listrik') ||
        q.includes('panel') ||
        q.includes('konslet') ||
        q.includes('kabel')
      ) {
        return 'Panduan penanganan MCB trip berulang di gedung perkuliahan:\n\n1. Pemeriksaan Beban: Ukur arus fasa menggunakan tang ampere (clamp meter) untuk memastikan apakah trip disebabkan beban lebih (overload) atau hubung singkat (short circuit).\n2. Isolasi Rangkaian: Matikan seluruh sakelar beban hilir, lalu naikkan MCB. Jika langsung trip tanpa beban, terdapat kebocoran isolasi kabel feeder ke ground.\n3. Titik Rawan: Periksa kotak kontak meja praktikum dan jalur kabel di atas plafon yang rentan terkena tetesan air atau gigitan tikus.\n4. Protokol K3: Pastikan aliran utama diputus saat pengencangan baut terminal busbar dan gunakan sepatu isolasi 1000V.';
      }

      if (
        q.includes('ac') ||
        q.includes('freon') ||
        q.includes('r32') ||
        q.includes('r410') ||
        q.includes('hvac') ||
        q.includes('kompresor') ||
        q.includes('dingin')
      ) {
        return 'Spesifikasi dan panduan pengisian freon AC split R32 / R410A:\n\n1. Tekanan Operasional: Tekanan hisap (suction) standar AC R32 adalah 120 - 140 PSI pada suhu ruang normal (25 - 30 derajat Celsius).\n2. Monitoring Arus: Selalu pantau arus kerja kompresor dengan tang ampere dan pastikan tidak melebihi ampere nameplate unit outdoor.\n3. Proses Vakum: Jika sistem mengalami kebocoran total, lakukan proses pemvakuman minimal 15 - 20 menit hingga jarum manifold mencapai -30 inHg sebelum pengisian ulang.\n4. Uji Kebocoran: Periksa sambungan flare nut indoor dan kran service outdoor menggunakan larutan pendeteksi kebocoran.';
      }

      if (
        q.includes('pipa') ||
        q.includes('pvc') ||
        q.includes('air') ||
        q.includes('bocor') ||
        q.includes('keran') ||
        q.includes('wastafel') ||
        q.includes('toilet') ||
        q.includes('plumbing')
      ) {
        return 'Prosedur perbaikan pipa air bersih PVC pecah:\n\n1. Penutupan Katup: Segera tutup stop kran distribusi di shaft pipa lantai terkait untuk menghentikan luapan air.\n2. Pemotongan: Potong bagian pipa yang retak secara tegak lurus dan bersihkan serpihan sisa potongan.\n3. Penyambungan: Gunakan socket atau watermur PVC tipe AW. Amplas permukaan kontak dan oleskan lem pipa PVC secara merata.\n4. Waktu Pengeringan: Biarkan lem kering minimal 1 jam untuk instalasi bertekanan gravitasi, atau 2 jam untuk instalasi booster pump sebelum valve dibuka kembali.';
      }

      if (
        q.includes('k3') ||
        q.includes('keselamatan') ||
        q.includes('ketinggian') ||
        q.includes('apd') ||
        q.includes('helm') ||
        q.includes('tangga') ||
        q.includes('harness')
      ) {
        return 'Standar K3 keselamatan kerja teknisi Sarpras FT UNJ di ketinggian:\n\n1. APD Wajib: Safety helmet bersertifikasi, full body harness dengan tali pengait ganda, sepatu safety anti-slip, dan sarung tangan kerja.\n2. Penempatan Tangga: Pasang tangga pada sudut kemiringan sekitar 75 derajat dengan tumpuan karet yang kokoh dan tidak licin.\n3. Barikade Area: Pasang garis pembatas atau papan peringatan di lantai dasar untuk mengamankan civitas dari risiko jatuhan perkakas.\n4. Kondisi Cuaca: Tunda pekerjaan atap dan outdoor unit saat hujan lebat atau angin kencang demi keselamatan.';
      }

      if (
        q.includes('suku cadang') ||
        q.includes('gudang') ||
        q.includes('sparepart') ||
        q.includes('logistik') ||
        q.includes('material') ||
        q.includes('bon')
      ) {
        return `Tata cara permohonan material dan suku cadang ke gudang Sarpras FT UNJ:\n\n1. Validasi Kebutuhan: Catat nomor ID Laporan ${APP_NAME} yang sedang dikerjakan dan rincian spesifikasi komponen pengganti.\n2. Formulir Bon Barang: Serahkan surat bon kerja kepada petugas logistik di Gudang Sarpras FT UNJ Gedung Dewi Sartika Lantai 1.\n3. Verifikasi Kondisi: Cek fisik barang sebelum meninggalkan gudang untuk memastikan kesesuaian tipe dan kapasitas.\n4. Pelaporan Selesai: Cantumkan daftar material yang terpakai pada resume penutupan laporan di portal teknisi.`;
      }

      if (
        q.includes('status') ||
        q.includes('selesai') ||
        q.includes('foto') ||
        q.includes('update') ||
        q.includes('penutupan') ||
        q.includes('bukti') ||
        q.includes('dokumentasi')
      ) {
        return 'SOP dokumentasi penyelesaian laporan kerja teknisi:\n\n1. Foto Kondisi: Ambil foto kondisi sebelum pengerjaan dan foto hasil akhir setelah perbaikan selesai.\n2. Catatan Teknisi: Tuliskan tindakan perbaikan konkret (misal: "Penggantian kapasitor 35uF dan pembersihan filter indoor").\n3. Verifikasi Lapangan: Konfirmasikan fungsi alat bersama penanggung jawab ruangan jika berada di tempat.\n4. Pembaruan Status: Ubah status laporan menjadi "Selesai" pada menu Laporan Ditugaskan.';
      }

      return `Terkait penanganan teknis tersebut, berikut langkah kerja standar teknisi Subbagian Umum & Sarana Prasarana FT UNJ:\n\n1. Lakukan survei lapangan dan pastikan isolasi sumber bahaya kelistrikan atau perpipaan.\n2. Siapkan perkakas kerja yang memadai dan gunakan APD standar K3.\n3. Koordinasikan dengan koordinator tim teknisi bila memerlukan suku cadang bernilai tinggi atau pengerjaan lintas divisi.\n4. Perbarui status laporan di ${APP_NAME} secara berkala agar pelapor dan pimpinan dapat memantau progres riil.`;
    }
  },

  pimpinan: {
    title: 'Helpdesk Layanan Eksekutif',
    subtitle: 'Analisis data fasilitas, efisiensi penanganan, & rekomendasi sarpras UNJ',
    senderName: 'Helpdesk Layanan Sarpras FT UNJ',
    initialMessage: `Selamat datang, Pimpinan. Ini adalah Helpdesk Layanan & Ringkasan Data Eksekutif ${APP_NAME}.\n\nTemukan informasi seputar kinerja sarana prasarana kampus, analisis tren kerusakan fasilitas, efisiensi waktu penanganan teknisi, serta proyeksi kebutuhan pemeliharaan gedung UNJ.\n\nAda indikator fasilitas kampus yang ingin Anda tinjau hari ini?`,
    placeholder: 'Tanyakan metrik kinerja, laporan fasilitas, atau rekomendasi anggaran...',
    headerAction: {
      label: 'Laporan Fasilitas',
      url: '/pimpinan/laporan',
      icon: 'product'
    },
    suggestions: [
      'Berapa persentase penyelesaian laporan fasilitas bulan ini?',
      'Gedung kampus mana yang memiliki laporan kerusakan terbanyak?',
      'Bagaimana performa dan rata-rata waktu respons tim teknisi?',
      'Kategori fasilitas apa yang paling menyerap biaya perbaikan?',
      'Apa rekomendasi pemeliharaan sarpras untuk semester depan?'
    ],
    generateAnswer: (query: string) => {
      const q = query.toLowerCase();

      if (
        q.includes('persentase') ||
        q.includes('penyelesaian') ||
        q.includes('bulan ini') ||
        q.includes('metrik') ||
        q.includes('capaian') ||
        q.includes('statistik')
      ) {
        return 'Ringkasan Kinerja Penanganan Fasilitas Bulan Ini:\n\n- Total Laporan Masuk: 128 laporan di seluruh kampus UNJ.\n- Laporan Dituntaskan: 104 laporan (Tingkat penyelesaian: 81.25%).\n- Sedang Dalam Pengerjaan: 18 laporan oleh tim teknisi Sarpras FT UNJ.\n- Menunggu Material: 6 laporan dalam proses pengadaan suku cadang.\n\nTingkat penyelesaian berada dalam kategori prima dan melampaui standar target layanan operasional Sarpras FT UNJ (minimal 75%).';
      }

      if (
        q.includes('gedung') ||
        q.includes('terbanyak') ||
        q.includes('lokasi') ||
        q.includes('rawan') ||
        q.includes('dewi sartika') ||
        q.includes('utc')
      ) {
        return 'Analisis Frekuensi Kendala Fasilitas Berdasarkan Gedung (Kampus A / FT UNJ):\n\n1. Gedung Dewi Sartika: 34 laporan (didominasi AC ruang kuliah dan kelistrikan).\n2. Lab Komputer & STI Gedung L FT: 28 laporan (didominasi multimedia proyektor dan kelistrikan praktikum).\n3. Gedung Ki Hajar Dewantara: 21 laporan (didominasi mebel/kursi kuliah dan pintu).\n4. Gedung Bung Hatta & Bengkel Teknik Elektro FT: 45 laporan tersebar merata.\n\nRekomendasi: Perlu diprioritaskan peremajaan pipa refrigeran AC di Gedung Dewi Sartika menjelang semester perkuliahan baru.';
      }

      if (
        q.includes('performa') ||
        q.includes('teknisi') ||
        q.includes('respons') ||
        q.includes('waktu') ||
        q.includes('kecepatan') ||
        q.includes('durasi')
      ) {
        return 'Evaluasi Efisiensi Tim Teknisi Subbagian Umum & Sarana Prasarana FT UNJ:\n\n- Waktu Respons Awal Rata-rata: 1.8 jam kerja sejak laporan diverifikasi.\n- Durasi Penyelesaian Rata-rata: 1.4 hari kerja untuk kategori Sedang, dan 3.2 jam untuk kategori Darurat.\n- Divisi Tercepat: Divisi Elektrikal & HVAC (tingkat kepuasan civitas 94.6%).\n- Faktor Hambatan: Keterlambatan umumnya terjadi pada komponen proyektor impor yang memerlukan waktu pemesanan ke distributor.';
      }

      if (
        q.includes('biaya') ||
        q.includes('anggaran') ||
        q.includes('dana') ||
        q.includes('belanja') ||
        q.includes('pengeluaran') ||
        q.includes('menyerap')
      ) {
        return 'Analisis Alokasi Biaya Pemeliharaan Fasilitas:\n\n1. Pendingin Ruangan (HVAC): Menyerap 42% dari total pengeluaran berjalan (penggantian kompresor, motor fan, dan pengisian freon).\n2. Multimedia & Audio Visual: Menyerap 26% (penggantian modul optik dan lampu proyektor).\n3. Kelistrikan: Menyerap 16% (kabel feeder, armature lampu, dan MCB panel).\n4. Plumbing & Sanitasi: Menyerap 10% (pompa pendorong, pelampung toren, dan kran).\n5. Sarana Mebel: Menyerap 6% (perbaikan hidrolik kursi dan engsel pintu).';
      }

      if (
        q.includes('rekomendasi') ||
        q.includes('semester') ||
        q.includes('depan') ||
        q.includes('saran') ||
        q.includes('proyeksi') ||
        q.includes('preventive')
      ) {
        return 'Rekomendasi Strategis Pemeliharaan Fasilitas Semester Mendatang:\n\n1. Program Pemeliharaan Berkala: Laksanakan servis AC serentak dan pembersihan filter di seluruh fakultas selama masa libur semester.\n2. Standardisasi Kabel Kelas: Terapkan kabel HDMI berkepang tebal dengan pelindung paten di seluruh ruang kuliah untuk menekan angka kerusakan port.\n3. Stok Penyangga Gudang: Tingkatkan buffer stock fitting lampu LED dan kran wastafel otomatis di bengkel Sarpras FT UNJ.\n4. Keseimbangan Beban: Lakukan audit dan pembagian ulang fasa MCB di gedung perkuliahan bertingkat.';
      }

      return `Berdasarkan data operasional ${APP_NAME}:\n\nSeluruh indikator kinerja utama (KPI) fasilitas kampus, kepuasan civitas, dan beban kerja teknisi terdokumentasi secara real-time.\n\nPimpinan dapat meninjau rincian distribusi pada menu Laporan Fasilitas dan Papan Progres untuk pengawasan menyeluruh.`;
    }
  },

  admin: {
    title: 'Helpdesk Layanan Operasional',
    subtitle: `Manajemen disposisi, log aktivitas, & tata kelola sistem ${APP_NAME}`,
    senderName: 'Helpdesk Layanan Sarpras FT UNJ',
    initialMessage: `Halo Super Admin! Selamat datang di Helpdesk Layanan Operasional ${APP_NAME}.\n\nTemukan jawaban panduan tata kelola sistem, manajemen antrean disposisi laporan, pengawasan akun sivitas dan teknisi, serta konfigurasi operasional sarpras UNJ.\n\nAda operasional sistem yang ingin Anda optimalkan?`,
    placeholder: 'Tanyakan tata kelola disposisi, eskalasi darurat, atau konfigurasi data...',
    headerAction: {
      label: 'Kelola Laporan',
      url: '/dashboard/product',
      icon: 'product'
    },
    suggestions: [
      'Bagaimana kriteria penugasan teknisi otomatis berdasarkan gedung?',
      'Apa yang harus dilakukan jika ada laporan prioritas Darurat masuk?',
      'Bagaimana prosedur reset akun atau penambahan data teknisi baru?',
      'Bagaimana cara mengekspor laporan bulanan sarpras UNJ?',
      'Bagaimana memantau laporan yang tertunda lebih dari 3 hari?'
    ],
    generateAnswer: (query: string) => {
      const q = query.toLowerCase();

      if (
        q.includes('disposisi') ||
        q.includes('penugasan') ||
        q.includes('otomatis') ||
        q.includes('gedung') ||
        q.includes('zonasi')
      ) {
        return 'Pedoman Disposisi dan Penugasan Teknisi Sarpras FT UNJ (Kampus A FT UNJ):\n\n1. Pembagian Zona Kampus A:\n   - Zona Barat (Gedung Dewi Sartika Lt. 4 FT & Ki Hajar Dewantara): Regu Teknisi 1.\n   - Zona Timur (Gedung L FT UNJ & Lab Komputer & STI): Regu Teknisi 2.\n   - Zona Penunjang (Bengkel Teknik Elektro & Mesin FT, Musholla & Parkir FT UNJ): Regu Teknisi 3.\n2. Kesesuaian Kualifikasi: Arahkan kendala elektrikal/HVAC kepada teknisi bersertifikasi kelistrikan, dan sanitasi/mebel kepada regu sipil perbengkelan.\n3. Perimbangan Beban: Tinjau antrean tugas aktif tiap personel di menu Sivitas & Teknisi sebelum mengalokasikan laporan baru.';
      }

      if (
        q.includes('darurat') ||
        q.includes('prioritas') ||
        q.includes('kritis') ||
        q.includes('bahaya') ||
        q.includes('kebakaran') ||
        q.includes('asap')
      ) {
        return 'Prosedur Operasional Penanganan Laporan Darurat:\n\n1. Notifikasi Cepat: Segera kontak teknisi siaga darurat via Pusat Koordinasi atau saluran telepon darurat Sarpras FT UNJ.\n2. Urutan Antrean: Sistem secara otomatis memposisikan laporan Darurat di baris paling atas dengan tanda merah mencolok.\n3. Pengamanan Fisik: Koordinasikan dengan satpam gedung terkait untuk memasang garis pembatas jika terdapat ancaman keselamatan (seperti korsleting terbuka atau plafon rapuh).\n4. Pelaporan Vertikal: Berikan laporan singkat status penanganan awal kepada Kepala Subbagian Umum & Sarana Prasarana FT UNJ.';
      }

      if (
        q.includes('akun') ||
        q.includes('reset') ||
        q.includes('teknisi baru') ||
        q.includes('user') ||
        q.includes('sso') ||
        q.includes('pendaftaran')
      ) {
        return 'Prosedur Pengelolaan Akun dan Kredensial:\n\n1. Akun Civitas (Pelapor): Terintegrasi dengan sistem Single Sign-On (SSO) email resmi UNJ (@mhs.unj.ac.id / @unj.ac.id).\n2. Akun Teknisi: Didaftarkan manual oleh Super Admin di menu Sivitas & Teknisi dengan mencantumkan NIP/NIK serta keahlian khusus.\n3. Reset Akses: Super Admin dapat memperbarui hak akses, mengubah status keaktifan akun, dan mereset kredensial masuk.';
      }

      if (
        q.includes('ekspor') ||
        q.includes('download') ||
        q.includes('rekap') ||
        q.includes('excel') ||
        q.includes('pdf') ||
        q.includes('laporan bulanan')
      ) {
        return 'Tata Cara Ekspor Rekapitulasi Data Fasilitas:\n\n1. Buka menu Laporan Fasilitas (/dashboard/product).\n2. Gunakan filter periode (misal: 30 hari terakhir), gedung, kategori masalah, atau status penyelesaian.\n3. Klik tombol Ekspor di pojok kanan atas tabel untuk menghasilkan berkas spreadsheet atau PDF resmi untuk keperluan arsip dan pelaporan universitas.';
      }

      if (
        q.includes('tertunda') ||
        q.includes('terlambat') ||
        q.includes('pending') ||
        q.includes('overdue') ||
        q.includes('3 hari') ||
        q.includes('macet')
      ) {
        return 'Langkah Monitoring Laporan Tertunda (Overdue):\n\n1. Tinjau Papan Progres Kanban (/dashboard/kanban) pada kolom "Menunggu Material" dan "Diproses".\n2. Identifikasi kartu laporan yang memiliki durasi pengerjaan melebihi SLA normal.\n3. Hubungi teknisi penanggung jawab melalui Pusat Koordinasi untuk mengonfirmasi kendala (misal kendala pengadaan suku cadang atau jadwal buka ruangan kuliah).\n4. Berikan catatan pembaruan agar pelapor tetap mendapatkan kepastian informasi.';
      }

      return `Sebagai Super Admin, Anda memegang kendali penuh atas tata kelola data operasional ${APP_NAME}.\n\nPastikan seluruh antrean laporan harian terdistribusi merata dan penanganan darurat ditindaklanjuti secara presisi oleh koordinator lapangan.`;
    }
  }
};

let messageCounter = 0;
function createMessage(
  sender: 'user' | 'assistant',
  text: string,
  isStreaming?: boolean
): ChatMessage {
  messageCounter += 1;
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
  return {
    id: `${sender}-${Date.now()}-${messageCounter}`,
    sender,
    text,
    timestamp: timeStr,
    isStreaming
  };
}

export interface RoleAiChatProps {
  aiRole: AiRole;
  className?: string;
}

export function RoleAiChat({ aiRole, className }: RoleAiChatProps) {
  const config = ROLE_CONFIGS[aiRole];

  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: `init-${aiRole}`,
      sender: 'assistant',
      text: config.initialMessage,
      timestamp: 'Baru saja'
    }
  ]);

  const [input, setInput] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const streamIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
    };
  }, []);

  const lastMessageText = messages[messages.length - 1]?.text;
  React.useEffect(() => {
    if (scrollRef.current && (lastMessageText !== undefined || isAnalyzing)) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lastMessageText, isAnalyzing]);

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isTyping) return;

    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }

    const userMsg = createMessage('user', query);
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    setIsAnalyzing(true);

    // Initial short pause before starting streaming response
    setTimeout(() => {
      setIsAnalyzing(false);
      const fullText = config.generateAnswer(query);

      const assistantMsg = createMessage('assistant', '', true);
      setMessages((prev) => [...prev, assistantMsg]);

      // Split into words and whitespace tokens for realistic streaming
      const tokens = fullText.split(/(\s+)/);
      let tokenIndex = 0;
      let accumulated = '';

      streamIntervalRef.current = setInterval(() => {
        if (tokenIndex < tokens.length) {
          accumulated += tokens[tokenIndex];
          tokenIndex += 1;
          const currentText = accumulated;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsg.id ? { ...m, text: currentText } : m))
          );
        } else {
          if (streamIntervalRef.current) {
            clearInterval(streamIntervalRef.current);
            streamIntervalRef.current = null;
          }
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsg.id ? { ...m, isStreaming: false } : m))
          );
          setIsTyping(false);
        }
      }, 25);
    }, 400);
  };

  const handleReset = () => {
    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }
    setIsTyping(false);
    setIsAnalyzing(false);
    setMessages([
      {
        id: `init-${aiRole}-${Date.now()}`,
        sender: 'assistant',
        text: 'Percakapan telah direset. Ada hal lain yang ingin Anda konsultasikan seputar fasilitas kampus UNJ?',
        timestamp: 'Baru saja'
      }
    ]);
    toast.info('Percakapan telah direset.');
  };

  const HeaderIcon = config.headerAction ? Icons[config.headerAction.icon] : null;

  return (
    <div
      className={cn(
        'flex flex-col flex-1 h-[calc(100vh-8.5rem)] max-w-4xl mx-auto w-full',
        className
      )}
    >
      <Card className='flex flex-col flex-1 overflow-hidden shadow-xs border bg-card'>
        {/* Header Asisten */}
        <CardHeader className='border-b px-4 py-3 sm:px-6 sm:py-4 flex-row items-center justify-between space-y-0 shrink-0 bg-background/50 backdrop-blur-sm'>
          <div className='flex items-center gap-3'>
            <div className='flex size-9 sm:size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0 shadow-xs'>
              <Icons.sparkles className='size-5' />
            </div>
            <div>
              <div className='flex items-center gap-2'>
                <CardTitle className='text-sm sm:text-base font-bold'>{config.title}</CardTitle>
                <Badge
                  variant='outline'
                  className='text-[10px] text-primary border-primary/30 py-0 px-1.5'
                >
                  Online
                </Badge>
              </div>
              <CardDescription className='text-xs line-clamp-1'>{config.subtitle}</CardDescription>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={handleReset}
              className='text-xs h-8 text-muted-foreground hover:text-foreground'
              aria-label='Reset Obrolan'
            >
              <Icons.trash className='size-3.5 mr-1.5' />
              <span className='hidden sm:inline'>Reset</span>
            </Button>
            {config.headerAction && HeaderIcon && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                render={
                  <Link href={config.headerAction.url} aria-label={config.headerAction.label} />
                }
                className='text-xs h-8 gap-1 hidden sm:flex'
              >
                <HeaderIcon className='size-3.5' />
                {config.headerAction.label}
              </Button>
            )}
          </div>
        </CardHeader>

        {/* Message Thread Body */}
        <CardContent
          ref={scrollRef}
          className='flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-muted/10'
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={cn(
                  'flex flex-col max-w-[85%] sm:max-w-[75%]',
                  isUser ? 'ml-auto items-end' : 'mr-auto items-start'
                )}
              >
                <div className='flex items-center gap-1.5 mb-1 px-1'>
                  <span className='text-[11px] font-medium text-muted-foreground'>
                    {isUser ? 'Anda' : config.senderName}
                  </span>
                  <span className='text-[10px] text-muted-foreground/70'>• {msg.timestamp}</span>
                </div>

                <div
                  className={cn(
                    'rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-xs',
                    isUser
                      ? 'bg-primary text-primary-foreground rounded-tr-xs'
                      : 'bg-card border text-foreground rounded-tl-xs'
                  )}
                >
                  {msg.text}
                  {msg.isStreaming && (
                    <span className='inline-block w-1.5 h-3.5 bg-primary/70 ml-1 animate-pulse rounded-xs align-middle' />
                  )}
                </div>
              </div>
            );
          })}

          {isAnalyzing && (
            <div className='flex flex-col max-w-[75%] mr-auto items-start'>
              <div className='flex items-center gap-1.5 mb-1 px-1'>
                <span className='text-[11px] font-medium text-muted-foreground'>
                  {config.senderName}
                </span>
                <span className='text-[10px] text-muted-foreground/70'>• Mengetik...</span>
              </div>
              <div className='rounded-2xl rounded-tl-xs px-4 py-3 bg-card border text-muted-foreground text-xs flex items-center gap-2'>
                <Icons.spinner className='size-3.5 animate-spin text-primary' />
                Sedang menganalisis kendala fasilitas kampus...
              </div>
            </div>
          )}
        </CardContent>

        {/* Footer & Composer */}
        <CardFooter className='border-t p-3 sm:p-4 flex flex-col gap-2.5 bg-background'>
          {/* Quick suggestions pills */}
          <div className='flex items-center gap-1.5 overflow-x-auto w-full pb-1 scrollbar-none'>
            <span className='text-[11px] font-semibold text-muted-foreground shrink-0 flex items-center gap-1'>
              <Icons.sparkles className='size-3 text-primary' /> Saran:
            </span>
            {config.suggestions.map((tanya, idx) => (
              <button
                key={idx}
                type='button'
                disabled={isTyping}
                onClick={() => handleSend(tanya)}
                className='text-[11px] shrink-0 rounded-full border bg-muted/30 hover:bg-muted px-2.5 py-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:pointer-events-none'
              >
                {tanya}
              </button>
            ))}
          </div>

          {/* Form input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className='flex items-center gap-2 w-full'
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={config.placeholder}
              className='flex-1 text-xs sm:text-sm h-10 rounded-xl'
              disabled={isTyping}
              autoFocus
            />
            <Button
              type='submit'
              size='sm'
              disabled={!input.trim() || isTyping}
              className='h-10 px-4 rounded-xl shrink-0'
              aria-label='Kirim Pesan'
            >
              {isTyping ? (
                <Icons.spinner className='size-4 animate-spin' />
              ) : (
                <>
                  <span className='hidden sm:inline mr-1.5'>Kirim</span>
                  <Icons.send className='size-4' />
                </>
              )}
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}

export function PelaporAiChat() {
  return <RoleAiChat aiRole='pelapor' />;
}

export function TeknisiAiChat() {
  return <RoleAiChat aiRole='teknisi' />;
}

export function PimpinanAiChat() {
  return <RoleAiChat aiRole='pimpinan' />;
}

export function AdminAiChat() {
  return <RoleAiChat aiRole='admin' />;
}
