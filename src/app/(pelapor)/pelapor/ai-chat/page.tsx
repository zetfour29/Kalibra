import PageContainer from '@/components/layout/page-container';
import { PelaporAiChat } from '@/features/ai-chat/components/pelapor-ai-chat';
import type { Metadata } from 'next';
import { APP_NAME } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Helpdesk Layanan | Portal Pelapor ${APP_NAME}`,
  description: 'Pusat bantuan terpadu kendala fasilitas kampus UNJ dan panduan pelaporan Sarpras FT UNJ.'
};

export default function PelaporAiChatPage() {
  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-4'>
        <PelaporAiChat />
      </div>
    </PageContainer>
  );
}
