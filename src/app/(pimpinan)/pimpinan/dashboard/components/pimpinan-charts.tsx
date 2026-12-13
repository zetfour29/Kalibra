'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Pie,
  PieChart,
  XAxis,
  YAxis
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

/* =========================================================================
   DATA SUMBER TERPADU DASHBOARD PIMPINAN (TOTAL = 248)
   ========================================================================= */

// 1. Data Bulanan Januari - Juni 2026 (Total Masuk = 248, Total Selesai = 188)
export const pimpinanMonthlyData = [
  { month: 'January', monthShort: 'Jan', monthFull: 'Januari', masuk: 38, selesai: 17 },
  { month: 'February', monthShort: 'Feb', monthFull: 'Februari', masuk: 62, selesai: 44 },
  { month: 'March', monthShort: 'Mar', monthFull: 'Maret', masuk: 48, selesai: 26 },
  { month: 'April', monthShort: 'Apr', monthFull: 'April', masuk: 15, selesai: 42 },
  { month: 'May', monthShort: 'Mei', monthFull: 'Mei', masuk: 42, selesai: 28 },
  { month: 'June', monthShort: 'Jun', monthFull: 'Juni', masuk: 43, selesai: 31 }
];

// Perhitungan Laporan Belum Selesai di Akhir Tiap Bulan (Kumulatif Masuk - Kumulatif Selesai)
export const pimpinanBelumSelesaiData = (() => {
  let cumMasuk = 0;
  let cumSelesai = 0;
  return pimpinanMonthlyData.map((item) => {
    cumMasuk += item.masuk;
    cumSelesai += item.selesai;
    return {
      month: item.monthShort,
      monthFull: item.monthFull,
      belumSelesai: cumMasuk - cumSelesai
    };
  });
})();

// Temuan Laporan Belum Selesai (Puncak dan Terakhir)
const peakBelumSelesai = pimpinanBelumSelesaiData.reduce(
  (max, cur) => (cur.belumSelesai > max.belumSelesai ? cur : max),
  pimpinanBelumSelesaiData[0]
);
const latestBelumSelesai = pimpinanBelumSelesaiData[pimpinanBelumSelesaiData.length - 1];

// 2. Data Donut Kategori Kerusakan (Total = 248)
export const pimpinanKategoriData = [
  {
    kategori: 'ac',
    label: 'AC / Pendingin Ruangan',
    count: 78,
    fill: 'var(--color-ac)',
    color: 'var(--chart-1)'
  },
  {
    kategori: 'listrik',
    label: 'Listrik',
    count: 62,
    fill: 'var(--color-listrik)',
    color: 'var(--chart-2)'
  },
  {
    kategori: 'multimedia',
    label: 'Multimedia / Audio Visual',
    count: 45,
    fill: 'var(--color-multimedia)',
    color: 'var(--chart-3)'
  },
  {
    kategori: 'plumbing',
    label: 'Plumbing / Saluran Air',
    count: 38,
    fill: 'var(--color-plumbing)',
    color: 'var(--chart-4)'
  },
  {
    kategori: 'furniture',
    label: 'Furniture / Mebel',
    count: 25,
    fill: 'var(--color-furniture)',
    color: 'var(--chart-5)'
  }
];

const pimpinanKategoriTotal = pimpinanKategoriData.reduce((sum, item) => sum + item.count, 0);

// 3. Matriks Gedung x Kategori Kerusakan Kampus A / FT UNJ (Peta Panas / Heatmap)
// Kolom: AC (78), Listrik (62), Multimedia (45), Plumbing (38), Furniture (25) -> Total 248
export const heatmapCategories = [
  { key: 'ac', label: 'AC', icon: Icons.snowflake },
  { key: 'listrik', label: 'Listrik', icon: Icons.bolt },
  { key: 'multimedia', label: 'Multimedia', icon: Icons.deviceTv },
  { key: 'plumbing', label: 'Plumbing', icon: Icons.droplet },
  { key: 'furniture', label: 'Furniture', icon: Icons.armchair }
] as const;

export const heatmapMatrix = [
  {
    gedung: 'Gedung Dewi Sartika',
    ruangRawan: 'R. 402 & Aula Lt. 2',
    values: { ac: 22, listrik: 14, multimedia: 14, plumbing: 7, furniture: 5 }
  },
  {
    gedung: 'Gedung Bung Hatta',
    ruangRawan: 'Koridor Lt. 2 & R. 308',
    values: { ac: 17, listrik: 13, multimedia: 9, plumbing: 8, furniture: 4 }
  },
  {
    gedung: 'Gedung L (Lab & Bengkel FT)',
    ruangRawan: 'Lab Elektro & Workshop Lt. 1',
    values: { ac: 14, listrik: 11, multimedia: 7, plumbing: 8, furniture: 4 }
  },
  {
    gedung: 'Ki Hajar Dewantara',
    ruangRawan: 'Lab Microteaching Lt. 3',
    values: { ac: 12, listrik: 10, multimedia: 6, plumbing: 5, furniture: 5 }
  },
  {
    gedung: 'Lab Komputer & STI Gedung L FT',
    ruangRawan: 'Lab STI Lt. 2 & Ruang Server',
    values: { ac: 8, listrik: 8, multimedia: 5, plumbing: 4, furniture: 4 }
  },
  {
    gedung: 'Musholla & Area Parkir FT UNJ',
    ruangRawan: 'Area Wudhu & Gerbang Parkir FT',
    values: { ac: 5, listrik: 6, multimedia: 4, plumbing: 6, furniture: 3 }
  }
];

// Hitung total baris per gedung
export const heatmapRowsWithTotal = heatmapMatrix.map((row) => {
  const rowTotal = Object.values(row.values).reduce((sum, val) => sum + val, 0);
  return { ...row, total: rowTotal };
});

// Hitung total kolom per kategori
export const heatmapColTotals = heatmapCategories.map((col) => {
  const colTotal = heatmapMatrix.reduce((sum, row) => sum + row.values[col.key], 0);
  return { ...col, total: colTotal };
});

// Grand total peta panas
export const heatmapGrandTotal = heatmapColTotals.reduce((sum, col) => sum + col.total, 0);

// Cari sel dengan nilai terbesar secara dinamis untuk temuan dan skala P
const maxCell = (() => {
  let max = { gedung: '', kategori: '', count: 0 };
  heatmapMatrix.forEach((row) => {
    heatmapCategories.forEach((col) => {
      const val = row.values[col.key];
      if (val > max.count) {
        max = { gedung: row.gedung, kategori: col.label, count: val };
      }
    });
  });
  return max;
})();

/* =========================================================================
   KOMPONEN LATAR POLA TITIK (SESUAI DESAIN DASHBOARD)
   ========================================================================= */

function DottedBackgroundPattern({ id = 'pattern-dots' }: { id?: string }) {
  return (
    <pattern id={id} x='0' y='0' width='10' height='10' patternUnits='userSpaceOnUse'>
      <circle className='dark:text-muted/40 text-muted' cx='2' cy='2' r='1' fill='currentColor' />
    </pattern>
  );
}

const CustomHatchedBar = (
  props: React.SVGProps<SVGRectElement> & {
    dataKey?: string;
    isHatched?: boolean;
  }
) => {
  const { fill, x, y, width, height, dataKey } = props;
  const isHatched = props.isHatched ?? true;

  return (
    <>
      <rect
        rx={4}
        x={x}
        y={y}
        width={width}
        height={height}
        stroke='none'
        fill={isHatched ? `url(#hatched-bar-pattern-${dataKey})` : fill}
      />
      <defs>
        <pattern
          key={dataKey}
          id={`hatched-bar-pattern-${dataKey}`}
          x='0'
          y='0'
          width='5'
          height='5'
          patternUnits='userSpaceOnUse'
          patternTransform='rotate(-45)'
        >
          <rect width='10' height='10' opacity={0.5} fill={fill} />
          <rect width='1' height='10' fill={fill} />
        </pattern>
      </defs>
    </>
  );
};

/* =========================================================================
   1. BARIS ATAS KIRI: PENANGANAN FASILITAS BULANAN (DATA 248 MASUK / 188 SELESAI)
   ========================================================================= */

const pimpinanBarConfig = {
  masuk: {
    label: 'Laporan Masuk',
    color: 'var(--chart-1)'
  },
  selesai: {
    label: 'Terselesaikan',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig;

export function PimpinanBarGraph() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className='h-full'
    >
      <Card className='h-full'>
        <CardHeader>
          <CardTitle>
            Penanganan Fasilitas Bulanan
            <Badge variant='outline'>
              <Icons.trendingUp />
              +8.4%
            </Badge>
          </CardTitle>
          <CardDescription>
            Perbandingan laporan masuk dan diselesaikan (Januari - Juni 2026)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={pimpinanBarConfig}>
            <BarChart accessibilityLayer data={pimpinanMonthlyData}>
              <rect
                x='0'
                y='0'
                width='100%'
                height='85%'
                fill='url(#pimpinan-multiple-pattern-dots)'
              />
              <defs>
                <DottedBackgroundPattern id='pimpinan-multiple-pattern-dots' />
              </defs>
              <XAxis
                dataKey='month'
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator='dashed' hideLabel />}
              />
              <Bar
                dataKey='masuk'
                color='var(--chart-1)'
                fill='var(--color-masuk)'
                shape={<CustomHatchedBar isHatched={false} />}
                radius={4}
                isAnimationActive={true}
                animationDuration={1100}
                animationEasing='ease-out'
              />
              <Bar
                dataKey='selesai'
                fill='var(--color-selesai)'
                shape={<CustomHatchedBar />}
                radius={4}
                isAnimationActive={true}
                animationDuration={1300}
                animationEasing='ease-out'
                animationBegin={150}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* =========================================================================
   2. BARIS ATAS KANAN: KATEGORI KERUSAKAN (DONUT - TOTAL TEPAT 248)
   ========================================================================= */

const kategoriConfig = {
  count: {
    label: 'Jumlah Laporan'
  },
  ac: {
    label: 'AC / Pendingin Ruangan',
    color: 'var(--chart-1)'
  },
  listrik: {
    label: 'Listrik',
    color: 'var(--chart-2)'
  },
  multimedia: {
    label: 'Multimedia / Audio Visual',
    color: 'var(--chart-3)'
  },
  plumbing: {
    label: 'Plumbing / Saluran Air',
    color: 'var(--chart-4)'
  },
  furniture: {
    label: 'Furniture / Mebel',
    color: 'var(--chart-5)'
  }
} satisfies ChartConfig;

export function PimpinanKategoriChart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      className='h-full'
    >
      <Card className='flex h-full flex-col'>
        <CardHeader className='items-center pb-0'>
          <CardTitle>
            Kategori Kerusakan
            <Badge variant='outline'>Semester Ini</Badge>
          </CardTitle>
          <CardDescription>Distribusi laporan fasilitas semester ini</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-1 flex-col items-center justify-between gap-4 pb-5 pt-2'>
          <ChartContainer
            config={kategoriConfig}
            className='[&_.recharts-text]:fill-background mx-auto aspect-square w-full max-h-[240px] min-h-[210px]'
          >
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey='kategori' hideLabel />} />
              <Pie
                data={pimpinanKategoriData}
                innerRadius={38}
                dataKey='count'
                nameKey='kategori'
                radius={10}
                cornerRadius={8}
                paddingAngle={4}
                isAnimationActive={true}
                animationDuration={1300}
                animationEasing='ease-out'
                animationBegin={150}
              >
                <LabelList
                  dataKey='count'
                  stroke='none'
                  fontSize={12}
                  fontWeight={500}
                  fill='currentColor'
                  formatter={(value) => String(value ?? '')}
                />
              </Pie>
            </PieChart>
          </ChartContainer>

          {/* Legenda & Persentase Kategori Kerusakan */}
          <div className='w-full space-y-2 border-t pt-3'>
            <div className='flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1'>
              <span>Kategori Kerusakan</span>
              <span>Jumlah &amp; Persentase</span>
            </div>
            <div className='space-y-1.5'>
              {pimpinanKategoriData.map((item) => {
                const pct = ((item.count / pimpinanKategoriTotal) * 100).toFixed(1);
                return (
                  <div
                    key={item.kategori}
                    className='flex items-center justify-between gap-2 rounded-md px-1.5 py-1 text-xs hover:bg-muted/40 transition-colors'
                  >
                    <div className='flex items-center gap-2 min-w-0'>
                      <span
                        className='size-2.5 rounded-full shrink-0'
                        style={{ backgroundColor: item.color }}
                        aria-hidden='true'
                      />
                      <span className='font-medium text-foreground truncate'>{item.label}</span>
                    </div>
                    <div className='flex items-center gap-2 shrink-0 tabular-nums'>
                      <span className='font-semibold text-foreground'>{item.count}</span>
                      <span className='text-muted-foreground w-11 text-right'>({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* =========================================================================
   3. BARIS BAWAH KIRI: TITIK RAWAN KERUSAKAN (PETA PANAS / HEATMAP CSS)
   ========================================================================= */

export function TitikRawanKerusakanChart() {
  const [replayKey, setReplayKey] = React.useState(0);
  const [hoveredCell, setHoveredCell] = React.useState<{
    gedung: string;
    catKey: string;
    catLabel: string;
    count: number;
    rowTotal: number;
  } | null>(null);
  const [hoveredTier, setHoveredTier] = React.useState<number | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className='h-full'
    >
      <Card className='flex h-full flex-col'>
        <CardHeader>
          <div className='flex items-center justify-between gap-2'>
            <CardTitle className='flex items-center gap-2'>
              Titik Rawan Kerusakan
              <Badge variant='outline'>Semester Ini</Badge>
            </CardTitle>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => setReplayKey((k) => k + 1)}
              className='size-7 rounded-md text-muted-foreground hover:text-foreground transition-all duration-300'
              title='Putar Ulang Animasi'
              aria-label='Putar Ulang Animasi Peta Panas'
            >
              <Icons.refresh className='size-3.5 transition-transform duration-500 active:rotate-180' />
            </Button>
          </div>
          <CardDescription>
            Distribusi titik rawan gedung dan ruangan Kampus A / FT UNJ per kategori semester ini.
          </CardDescription>
        </CardHeader>
        <CardContent className='flex-1 flex flex-col justify-between pb-4'>
          {/* Heatmap Grid Container - responsif, tanpa teks gedung terpotong */}
          <div className='w-full overflow-x-auto'>
            <div className='min-w-[540px] space-y-2'>
              {/* Header Kolom */}
              <div className='grid grid-cols-[190px_repeat(5,minmax(54px,1fr))_50px] gap-1.5 items-center pb-1.5 border-b border-border/40 text-center text-xs font-semibold text-muted-foreground'>
                <div className='flex items-center gap-1.5 text-left pl-1 font-medium'>
                  <Icons.mapPin className='size-3 text-muted-foreground/70 shrink-0' />
                  <span>Gedung &amp; Ruang Rawan</span>
                </div>
                {heatmapCategories.map((cat) => {
                  const Icon = cat.icon;
                  const isColActive = hoveredCell?.catKey === cat.key;
                  return (
                    <span
                      key={cat.key}
                      className={cn(
                        'flex items-center justify-center gap-1 whitespace-nowrap transition-colors duration-200',
                        isColActive ? 'text-primary font-bold' : 'text-muted-foreground'
                      )}
                    >
                      <Icon
                        className={cn(
                          'size-3 hidden sm:inline-block shrink-0',
                          isColActive ? 'text-primary' : 'text-muted-foreground/60'
                        )}
                      />
                      <span>{cat.label}</span>
                    </span>
                  );
                })}
                <span className='font-bold text-foreground'>Total</span>
              </div>

              {/* Baris Gedung */}
              {heatmapRowsWithTotal.map((row, rowIdx) => {
                const isRowActive = hoveredCell?.gedung === row.gedung;
                return (
                  <div
                    key={row.gedung}
                    className='grid grid-cols-[190px_repeat(5,minmax(54px,1fr))_50px] gap-1.5 items-center'
                  >
                    <div className='pl-1 pr-1 min-w-0'>
                      <span
                        className={cn(
                          'text-xs font-semibold block leading-snug transition-colors duration-200',
                          isRowActive ? 'text-primary font-bold' : 'text-foreground'
                        )}
                      >
                        {row.gedung}
                      </span>
                      <span className='text-[10px] text-muted-foreground block leading-tight mt-0.5'>
                        {row.ruangRawan}
                      </span>
                    </div>

                    {heatmapCategories.map((cat, colIdx) => {
                      const val = row.values[cat.key];
                      // Formula intensitas sesuai spesifikasi: P = 10 + 75 * (val / maxCell)
                      const p = Math.round(10 + 75 * (val / maxCell.count));
                      const isMax = row.gedung === maxCell.gedung && cat.label === maxCell.kategori;
                      const isHovered =
                        hoveredCell?.gedung === row.gedung && hoveredCell?.catKey === cat.key;
                      const isSameRow = hoveredCell?.gedung === row.gedung;
                      const isSameCol = hoveredCell?.catKey === cat.key;
                      const tierIndex = p < 25 ? 0 : p < 45 ? 1 : p < 60 ? 2 : p < 75 ? 3 : 4;
                      const isTierActive = hoveredTier !== null && hoveredTier === tierIndex;
                      const isDimmed =
                        (hoveredCell !== null && !isHovered && !isSameRow && !isSameCol) ||
                        (hoveredTier !== null && !isTierActive);

                      return (
                        <motion.div
                          key={`${row.gedung}-${cat.key}-${replayKey}`}
                          initial={{ opacity: 0, scale: 0.65, y: 8, filter: 'blur(1px)' }}
                          animate={{
                            opacity: isDimmed ? 0.35 : 1,
                            scale: isHovered ? 1.15 : isDimmed ? 0.95 : 1,
                            y: 0,
                            filter: 'blur(0px)'
                          }}
                          whileHover={{
                            scale: 1.16,
                            y: -2,
                            transition: { type: 'spring', stiffness: 450, damping: 25 }
                          }}
                          transition={{
                            duration: 0.45,
                            delay: 0.04 + rowIdx * 0.035 + colIdx * 0.02,
                            ease: [0.16, 1, 0.3, 1]
                          }}
                          onMouseEnter={() =>
                            setHoveredCell({
                              gedung: row.gedung,
                              catKey: cat.key,
                              catLabel: cat.label,
                              count: val,
                              rowTotal: row.total
                            })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          style={{
                            backgroundColor: `color-mix(in oklab, var(--primary) ${p}%, transparent)`
                          }}
                          className={cn(
                            'relative flex items-center justify-center py-2 rounded-md text-xs font-semibold text-foreground select-none cursor-pointer transition-all duration-200',
                            isHovered && 'ring-2 ring-primary shadow-lg shadow-primary/25 z-20',
                            isMax && !hoveredCell && 'ring-1 ring-primary/60 shadow-xs'
                          )}
                          title={`${row.gedung}, ${cat.label}: ${val} laporan`}
                          aria-label={`${row.gedung}, ${cat.label}: ${val} laporan`}
                        >
                          {isMax && (
                            <span
                              className='absolute -top-1 -right-1 flex size-2 pointer-events-none'
                              aria-hidden='true'
                            >
                              <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75' />
                              <span className='relative inline-flex rounded-full size-2 bg-primary' />
                            </span>
                          )}
                          <span className='tabular-nums'>{val}</span>
                        </motion.div>
                      );
                    })}

                    {/* Kolom Total Baris */}
                    <motion.div
                      key={`total-${row.gedung}-${replayKey}`}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.4,
                        delay: 0.2 + rowIdx * 0.035,
                        ease: [0.16, 1, 0.3, 1]
                      }}
                      className={cn(
                        'flex items-center justify-center py-2 text-xs font-bold transition-colors select-none',
                        isRowActive ? 'text-primary font-extrabold' : 'text-muted-foreground'
                      )}
                    >
                      {row.total}
                    </motion.div>
                  </div>
                );
              })}

              {/* Baris Total Bawah */}
              <motion.div
                key={`total-row-${replayKey}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className='grid grid-cols-[190px_repeat(5,minmax(54px,1fr))_50px] gap-1.5 items-center pt-1.5 border-t border-border/50'
              >
                <span className='text-xs font-bold text-muted-foreground pl-1'>Total</span>
                {heatmapColTotals.map((col) => {
                  const isColActive = hoveredCell?.catKey === col.key;
                  return (
                    <div
                      key={col.key}
                      className={cn(
                        'flex items-center justify-center py-1.5 text-xs font-bold transition-colors select-none',
                        isColActive ? 'text-primary font-extrabold' : 'text-muted-foreground'
                      )}
                    >
                      {col.total}
                    </div>
                  );
                })}
                <div className='flex items-center justify-center py-1.5 text-xs font-extrabold text-foreground bg-transparent select-none'>
                  {heatmapGrandTotal}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Legenda Skala & Temuan Otomatis dengan AnimatePresence */}
          <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-border/40 mt-3 text-xs text-muted-foreground'>
            <div className='flex items-center gap-1.5'>
              <span className='text-[11px]'>Sedikit</span>
              <div className='flex items-center gap-1'>
                {[12, 30, 48, 66, 85].map((p, idx) => (
                  <motion.button
                    key={idx}
                    type='button'
                    whileHover={{ scale: 1.35 }}
                    whileTap={{ scale: 0.9 }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.4 + idx * 0.05, duration: 0.3 }}
                    onMouseEnter={() => setHoveredTier(idx)}
                    onMouseLeave={() => setHoveredTier(null)}
                    className={cn(
                      'size-3 rounded-xs transition-all duration-200 cursor-pointer',
                      hoveredTier === idx && 'ring-2 ring-primary ring-offset-1'
                    )}
                    style={{
                      backgroundColor: `color-mix(in oklab, var(--primary) ${p}%, transparent)`
                    }}
                    aria-label={`Tingkat intensitas level ${idx + 1}`}
                    title={`Tingkat intensitas level ${idx + 1} (Klik / Arahkan kursor)`}
                  />
                ))}
              </div>
              <span className='text-[11px]'>Banyak</span>
            </div>

            <div className='min-h-[22px] flex items-center sm:justify-end'>
              <AnimatePresence mode='wait'>
                {hoveredCell ? (
                  <motion.div
                    key='hovered'
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className='text-xs font-medium text-foreground flex items-center gap-1.5'
                  >
                    <span className='size-2 rounded-full bg-primary animate-pulse' />
                    <span>
                      <strong className='text-primary'>{hoveredCell.gedung}</strong> •{' '}
                      {hoveredCell.catLabel}:{' '}
                      <strong className='text-foreground'>{hoveredCell.count} laporan</strong>{' '}
                      <span className='text-muted-foreground'>
                        ({Math.round((hoveredCell.count / hoveredCell.rowTotal) * 100)}% dari gedung
                        ini)
                      </span>
                    </span>
                  </motion.div>
                ) : (
                  <motion.p
                    key='default'
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className='text-xs text-muted-foreground text-left sm:text-right flex items-center gap-1.5'
                  >
                    <span className='size-2 rounded-full bg-primary/70' />
                    <span>
                      Terbanyak: <strong className='text-foreground'>{maxCell.kategori}</strong> di
                      Gedung <strong className='text-foreground'>{maxCell.gedung}</strong> (
                      {maxCell.count} laporan).
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* =========================================================================
   4. BARIS BAWAH KANAN: LAPORAN BELUM SELESAI (GRAFIK AREA RECHARTS)
   ========================================================================= */

const areaChartConfig = {
  belumSelesai: {
    label: 'Belum Selesai',
    color: 'var(--primary)'
  }
} satisfies ChartConfig;

export function LaporanBelumSelesaiChart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className='h-full'
    >
      <Card className='flex h-full flex-col'>
        <CardHeader>
          <CardTitle>
            Laporan Belum Selesai
            <Badge variant='outline' className='inline-flex items-center gap-1.5 font-medium'>
              <span className='size-1.5 rounded-full bg-amber-500 animate-pulse' />
              {`Juni: ${latestBelumSelesai.belumSelesai}`}
            </Badge>
          </CardTitle>
          <CardDescription>
            Laporan menunggu penugasan dan sedang diproses pada akhir tiap bulan.
          </CardDescription>
        </CardHeader>
        <CardContent className='flex-1 flex flex-col justify-between pb-4'>
          <ChartContainer config={areaChartConfig} className='aspect-auto h-[220px] w-full'>
            <AreaChart
              accessibilityLayer
              data={pimpinanBelumSelesaiData}
              margin={{ left: -16, right: 12, top: 8, bottom: 4 }}
            >
              <rect x='0' y='0' width='100%' height='85%' fill='url(#area-pimpinan-pattern-dots)' />
              <defs>
                <DottedBackgroundPattern id='area-pimpinan-pattern-dots' />
                <linearGradient id='pimpinan-area-smooth-gradient' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='var(--primary)' stopOpacity={0.4} />
                  <stop offset='50%' stopColor='var(--primary)' stopOpacity={0.15} />
                  <stop offset='95%' stopColor='var(--primary)' stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray='3 3' className='stroke-border/40' />
              <XAxis
                dataKey='month'
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                className='text-xs fill-muted-foreground'
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                domain={[0, 70]}
                tickCount={5}
                allowDecimals={false}
                className='text-xs fill-muted-foreground'
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    hideLabel
                    formatter={(value, _name, item) => [
                      `${value} laporan`,
                      item?.payload?.monthFull || 'Bulan'
                    ]}
                  />
                }
              />
              <Area
                dataKey='belumSelesai'
                type='monotone'
                fill='url(#pimpinan-area-smooth-gradient)'
                stroke='var(--primary)'
                strokeWidth={2.5}
                isAnimationActive={true}
                animationDuration={1500}
                animationEasing='ease-out'
                animationBegin={250}
                dot={{
                  r: 4,
                  fill: 'var(--primary)',
                  strokeWidth: 2,
                  stroke: 'var(--card)'
                }}
                activeDot={{
                  r: 6,
                  fill: 'var(--primary)',
                  strokeWidth: 2.5,
                  stroke: 'var(--card)'
                }}
              />
            </AreaChart>
          </ChartContainer>

          {/* Temuan Otomatis di Bawah Grafik */}
          <div className='pt-3 text-xs text-muted-foreground border-t border-border/40 mt-3 flex items-center gap-1.5'>
            <span className='size-2 rounded-full bg-amber-500/80 animate-pulse' />
            <span>
              Puncak{' '}
              <strong className='text-foreground'>{peakBelumSelesai.belumSelesai} laporan</strong>{' '}
              pada {peakBelumSelesai.monthFull}; saat ini{' '}
              <strong className='text-foreground'>{latestBelumSelesai.belumSelesai} laporan</strong>{' '}
              aktif.
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
