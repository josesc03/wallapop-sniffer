import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import { type Lang, useI18n } from '@/lib/i18n';
import { navigate } from '@/lib/navigation';
import { cn } from '@/lib/cn';

interface LayoutProps {
  children: ReactNode;
  /** Menú de usuario u otras acciones a la derecha de la cabecera. */
  actions?: ReactNode;
}

const LANGS: Lang[] = ['es', 'en'];

function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t('layout.language')} className="flex items-center gap-1">
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={cn(
            'min-h-9 min-w-9 cursor-pointer rounded-md px-2 font-body text-body-sm uppercase',
            lang === code
              ? 'bg-(--color-surface-subtle) font-semibold'
              : 'text-(--color-text-secondary) hover:bg-(--color-surface-subtle-hover)',
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

export function Layout({ children, actions }: LayoutProps) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-6 py-5">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          aria-label={t('layout.home')}
        >
          <Logo />
        </a>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {actions}
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16">{children}</main>
      <footer className="border-t border-(--color-border-subtle) px-6 py-6 text-center font-body text-caption text-(--color-text-secondary)">
        <p>
          {t('layout.footer')}{' '}
          <a
            href="/privacy"
            className="underline"
            onClick={(e) => {
              e.preventDefault();
              navigate('/privacy');
            }}
          >
            {t('layout.privacy')}
          </a>
        </p>
      </footer>
    </div>
  );
}
