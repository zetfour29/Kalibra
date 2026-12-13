import type { Metadata } from 'next';
import { APP_NAME } from '@/lib/brand';
import DetailRiwayatClient from './detail-riwayat-client';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  return {
    title: `Tiket ${decodedId} | ${APP_NAME}`,
    description: `Rincian tiket pemeliharaan sarana prasarana ${decodedId} Subbagian Umum & Sarana Prasarana FT UNJ.`
  };
}

export default async function RiwayatDetailPage({ params }: PageProps) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  return <DetailRiwayatClient id={decodedId} />;
}

