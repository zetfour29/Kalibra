import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { StatusBadge } from '@/features/role-common/components/status-badge';

type KategoriSingkat =
  | 'Elektrikal'
  | 'Plumbing / Sanitasi'
  | 'Bangunan & Fasilitas Kelas'
  | 'Dampak Lingkungan';

const laporanData: Array<{
  lokasi: string;
  item: string;
  kategori: KategoriSingkat;
  status: string;
}> = [
  {
    lokasi: 'Gedung Dewi Sartika Lt. 4 (FT UNJ)',
    item: 'AC Ruang Kuliah FT Tidak Dingin',
    kategori: 'Elektrikal',
    status: 'DALAM_PERBAIKAN'
  },
  {
    lokasi: 'Lab Komputer & STI Gedung L FT',
    item: 'Proyektor Ruang Praktikum Rusak',
    kategori: 'Elektrikal',
    status: 'DALAM_PERBAIKAN'
  },
  {
    lokasi: 'Bengkel Teknik Elektro & Mesin FT',
    item: 'MCB Panel Daya Sering Trip',
    kategori: 'Elektrikal',
    status: 'MENUNGGU_VERIFIKASI'
  },
  {
    lokasi: 'Gedung Ki Hajar Dewantara (Area FT)',
    item: 'Pintu Ruang Kuliah 203 Macet',
    kategori: 'Bangunan & Fasilitas Kelas',
    status: 'SELESAI'
  },
  {
    lokasi: 'Toilet Gedung L FT UNJ',
    item: 'Keran Air Patah & Rembes',
    kategori: 'Plumbing / Sanitasi',
    status: 'SELESAI'
  }
];

function renderCategoryIcon(kategori: KategoriSingkat) {
  switch (kategori) {
    case 'Elektrikal':
      return <Icons.bolt className='size-4' />;
    case 'Plumbing / Sanitasi':
      return <Icons.droplet className='size-4' />;
    case 'Bangunan & Fasilitas Kelas':
      return <Icons.building className='size-4' />;
    case 'Dampak Lingkungan':
      return <Icons.shieldCheck className='size-4' />;
  }
}

export function RecentSales() {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Laporan Fasilitas Terbaru</CardTitle>
        <CardDescription>5 laporan pengaduan fasilitas terkini FT UNJ.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-5'>
          {laporanData.map((item, index) => (
            <div key={index} className='flex items-center gap-3'>
              <div
                className='flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary'
                title={item.kategori}
                aria-label={item.kategori}
              >
                {renderCategoryIcon(item.kategori)}
              </div>
              <div className='min-w-0 flex-1 space-y-0.5'>
                <p className='text-sm leading-snug font-medium truncate'>{item.lokasi}</p>
                <p className='text-muted-foreground text-xs sm:text-sm leading-snug truncate'>
                  {item.item}
                </p>
              </div>
              <div className='ml-auto shrink-0 font-medium'>
                <StatusBadge status={item.status} className='w-[116px] text-[11px]' />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
