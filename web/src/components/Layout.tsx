import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import { navigate } from '@/lib/navigation';

interface LayoutProps {
  children: ReactNode;
  /** Menú de usuario u otras acciones a la derecha de la cabecera. */
  actions?: ReactNode;
}

export function Layout({ children, actions }: LayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-5">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          aria-label="Wallapop Sniffer home"
        >
          <Logo />
        </a>
        {actions}
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16">{children}</main>
      <footer className="border-t border-(--color-border-subtle) px-6 py-6 text-center font-body text-caption text-(--color-text-secondary)">
        <p>
          Educational project, not affiliated with Wallapop.{' '}
          <a
            href="/privacy"
            className="underline"
            onClick={(e) => {
              e.preventDefault();
              navigate('/privacy');
            }}
          >
            Privacy policy
          </a>
        </p>
      </footer>
    </div>
  );
}
