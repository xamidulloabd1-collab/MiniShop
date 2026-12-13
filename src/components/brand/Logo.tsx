'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  href?: string;
  className?: string;
  variant?: 'dark' | 'light' | 'auto';
}

const sizes = {
  sm: { box: 'w-7 h-7', text: 'text-lg', radius: 'rounded-md' },
  md: { box: 'w-9 h-9', text: 'text-xl', radius: 'rounded-xl' },
  lg: { box: 'w-12 h-12', text: 'text-2xl', radius: 'rounded-2xl' },
  xl: { box: 'w-16 h-16', text: 'text-4xl', radius: 'rounded-3xl' },
};

export function Logo({
  size = 'md',
  showText = true,
  href = '/',
  className,
  variant = 'auto',
}: LogoProps) {
  const s = sizes[size];

  const isDark = variant === 'dark';
  const isLight = variant === 'light';

  const bgClass = isDark
    ? 'bg-obsidian'
    : isLight
    ? 'bg-ivory'
    : 'bg-obsidian dark:bg-ivory';

  const fgClass = isDark
    ? 'text-ivory'
    : isLight
    ? 'text-obsidian'
    : 'text-ivory dark:text-obsidian';

  const content = (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div className={cn(s.box, s.radius, bgClass, 'flex items-center justify-center relative flex-shrink-0')}>
        <svg
          viewBox="0 0 64 64"
          className={cn('w-2/3 h-2/3', fgClass)}
          fill="none"
          aria-hidden="true"
        >
          {/* Bag body */}
          <path
            d="M16 30 L16 48 C16 50 17.5 51.5 19.5 51.5 L44.5 51.5 C46.5 51.5 48 50 48 48 L48 30"
            fill="currentColor"
          />
          {/* M letter */}
          <path
            d="M23 43 L23 35 L29 40 L32 34 L35 40 L41 35 L41 43"
            stroke={isDark ? '#171717' : isLight ? '#F8F5EF' : 'var(--logo-bg, #171717)'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            className="dark:stroke-ivory"
            style={!isDark && !isLight ? { stroke: 'currentColor' } : undefined}
          />
          {/* Handle */}
          <path
            d="M25 30 C25 24 28 21 32 21 C36 21 39 24 39 30"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Accent dot */}
          <circle cx="48" cy="18" r="3.5" fill="#B8C9A3" />
        </svg>
      </div>
      {showText && (
        <span className={cn('font-serif font-bold', s.text)}>MiniShop</span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} aria-label="MiniShop — Bosh sahifa">
        {content}
      </Link>
    );
  }

  return content;
}
