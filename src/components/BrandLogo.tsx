import { useState } from 'react';
import { Moon } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'hero';
  className?: string;
}

const LOGO_SRC = '/assets/aistudio/golden-islamic-mosque_473f2c3c.png';

export function BrandLogo({ size = 'sm', className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'hero'
      ? 'h-24 w-24 sm:h-28 sm:w-28 md:h-32 md:w-32'
      : size === 'md'
        ? 'h-12 w-12'
        : 'h-9 w-9';

  if (failed) {
    return (
      <div
        className={`brand-logo-wrapper flex cursor-pointer items-center justify-center rounded-2xl bg-[#1A1613] text-[#E6855A] ${dims} ${className}`}
        aria-label="Logo Ramadancom 1448"
      >
        <Moon className="brand-logo-motion h-1/2 w-1/2" />
      </div>
    );
  }

  return (
    <div
      className={`brand-logo-wrapper relative shrink-0 cursor-pointer select-none ${dims} ${className}`}
    >
      {size === 'hero' && (
        <div
          aria-hidden="true"
          className="brand-logo-glow pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(230,133,90,0.34)_0%,rgba(218,165,68,0.18)_44%,transparent_72%)] opacity-80 blur-xl"
        />
      )}
      <img
        src={LOGO_SRC}
        alt="Logo Ramadancom 1448 — Croissant doré et mosquée"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="brand-logo-motion relative h-full w-full object-contain drop-shadow-[0_6px_18px_rgba(230,133,90,0.24)]"
      />
    </div>
  );
}
