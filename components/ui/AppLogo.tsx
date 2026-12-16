// components/ui/AppLogo.tsx — logo aplikasi (ikon W: /icon-512.png; tanda tanpa kotak: /logo-mark.svg)
// Satu-satunya tempat logo dirender (Header, Sidebar, Login, Splash, PWA banner).
'use client';

import Image from 'next/image';
import { clsx } from 'clsx';
import { APP_NAME } from '@/lib/constants';

export function AppLogo({ size = 'm', priority, className }: { size?: 's' | 'm' | 'l' | 'xl'; priority?: boolean; className?: string }) {
  // Ukuran kecil (header, sidebar): tanda W saja tanpa kotak — menyatu dengan latar semua tema.
  // Ukuran besar (login, splash, PIN, tentang): ikon penuh dengan latar navy.
  const bare = size === 's' || size === 'm';
  return (
    <span className={clsx('wp-logo', `wp-logo--${size}`, bare && 'wp-logo--bare', className)}>
      {bare
        ? <Image src="/logo-mark.svg" alt={APP_NAME} width={392} height={330} priority={priority} unoptimized />
        : <Image src="/icon-512.png" alt={APP_NAME} width={512} height={512} priority={priority} />}
    </span>
  );
}

export default AppLogo;
