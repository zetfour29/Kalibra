import { Suspense } from 'react';
import ForgotPasswordView from '@/features/auth/components/forgot-password-view';
import type { Metadata } from 'next';
import { APP_NAME, APP_TAGLINE } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Lupa Kata Sandi | ${APP_NAME} - ${APP_TAGLINE}`,
  description: 'Pusat bantuan pemulihan kata sandi dan akun civitas akademika Fakultas Teknik Universitas Negeri Jakarta.'
};

export default function LupaKataSandiPage() {
  return (
    <Suspense fallback={null}>
      <ForgotPasswordView />
    </Suspense>
  );
}

