import * as React from 'react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Icons } from '@/components/icons';
import { InteractiveGridPattern } from './interactive-grid';
import UserAuthForm from './user-auth-form';
import { APP_NAME } from '@/lib/brand';

export default function SignInViewPage({ previewMode = false }: { previewMode?: boolean }) {
  return (
    <div className='relative flex min-h-screen flex-col items-center justify-center overflow-hidden md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <Link
        href='/'
        className={cn(
          buttonVariants({ variant: 'ghost' }),
          'absolute top-4 right-4 z-20 md:top-8 md:right-8'
        )}
      >
        Kembali ke Beranda
      </Link>

      {/* ─── SISI KIRI: BRAND IDENTITAS KALIBRA (SIDEBAR DENGAN GRID & KUTIPAN) ─── */}
      <div className='bg-muted relative hidden h-full flex-col p-10 text-white lg:flex dark:border-r'>
        <div className='absolute inset-0 bg-sidebar' />
        <div className='text-sidebar-foreground relative z-20 flex items-center text-lg font-medium'>
          <Icons.logo className='size-8 shrink-0 mr-2.5' />
          <span className='font-bold tracking-tight'>{APP_NAME}</span>
        </div>
        <InteractiveGridPattern
          className={cn(
            'mask-[radial-gradient(400px_circle_at_center,white,transparent)]',
            'inset-x-0 inset-y-[0%] h-full skew-y-12'
          )}
        />
        <div className='text-sidebar-foreground relative z-20 mt-auto'>
          <blockquote className='space-y-2'>
            <p className='text-lg leading-relaxed'>
              &ldquo;Layanan terpadu pelaporan dan pemeliharaan fasilitas sarana prasarana pembelajaran Universitas Negeri Jakarta.&rdquo;
            </p>
            <footer className='text-sidebar-foreground/70 text-sm'>
              Subbagian Umum & Sarana Prasarana FT UNJ
            </footer>
          </blockquote>
        </div>
      </div>

      {/* ─── SISI KANAN: FORMULIR LOGIN BERSIH ─── */}
      <div className='flex h-full items-center justify-center p-4 lg:p-8'>
        <div className='mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]'>
          <div className='flex flex-col space-y-2 text-center items-center'>
            <Icons.logo className='lg:hidden size-10 shrink-0 mb-1' />
            <h1 className='text-2xl font-semibold tracking-tight'>
              Masuk ke Akun
            </h1>
            <p className='text-muted-foreground text-sm'>
              Masukkan NIM / NIDN / NUPTK dan kata sandi Anda di bawah ini
            </p>
          </div>

          <React.Suspense
            fallback={
              <div className='flex h-48 items-center justify-center'>
                <Icons.spinner className='size-6 animate-spin text-muted-foreground' />
              </div>
            }
          >
            <UserAuthForm previewMode={previewMode} />
          </React.Suspense>

          <p className='text-muted-foreground px-8 text-center text-xs'>
            Dengan melanjutkan, Anda menyetujui Ketentuan Layanan dan Kebijakan Privasi {APP_NAME}.
          </p>
        </div>
      </div>
    </div>
  );
}
