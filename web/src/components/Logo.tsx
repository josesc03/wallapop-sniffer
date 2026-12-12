import { cn } from '@/lib/cn';

/** Isotipo propio: lupa con una marca de verificación (vigilar un precio). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('size-8', className)}>
      <rect width="64" height="64" rx="14" fill="var(--color-brand)" />
      <circle cx="28" cy="28" r="12" fill="none" stroke="#fff" strokeWidth="5" />
      <path d="M37 37l12 12" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M22 28l4 4 8-9"
        fill="none"
        stroke="#fff"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span className="font-display text-h4">Wallapop Sniffer</span>
    </span>
  );
}
