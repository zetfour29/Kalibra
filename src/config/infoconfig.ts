import type { InfobarContent } from '@/components/ui/infobar';

export const productInfoContent: InfobarContent = {
  title: 'Manajemen Laporan Fasilitas',
  sections: [
    {
      title: 'Ringkasan',
      description:
        'Halaman Laporan Fasilitas memungkinkan SuperAdmin Sarpras FT UNJ memverifikasi laporan kerusakan, menetapkan tingkat urgensi (Rendah, Sedang, Tinggi, Darurat), serta memantau Total Reports per fasilitas di Kampus A FT UNJ.',
      links: [
        {
          title: 'Panduan Verifikasi Laporan Sarpras FT UNJ',
          url: '#'
        }
      ]
    },
    {
      title: 'Penetapan Tingkat Urgensi',
      description:
        'Laporan baru dari pelapor masuk dengan prioritas awal Sedang. SuperAdmin berwenang menilai dampak kerusakan dan menetapkan tingkat urgensi final secara langsung di kolom Tingkat Urgensi pada tabel maupun formulir edit.',
      links: [
        {
          title: 'Standar Prioritas Sarpras FT UNJ',
          url: '#'
        }
      ]
    },
    {
      title: 'Kolom Data Laporan',
      description:
        'Setiap baris menampilkan Foto, Fasilitas & Lokasi, Kategori, Tingkat Urgensi (Admin), Total Reports, dan Deskripsi kerusakan yang dapat disaring maupun dicari secara cepat.',
      links: [
        {
          title: 'Spesifikasi Data Sarpras',
          url: '#'
        }
      ]
    }
  ]
};
