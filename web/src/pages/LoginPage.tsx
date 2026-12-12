import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/alert';
import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { TextInput } from '@/components/text-input';
import { api, errorMessage } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { navigate } from '@/lib/navigation';

export function LoginPage() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    setPending(true);
    try {
      await api.requestLink(email, accepted, lang);
      setSent(true);
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8 pt-12">
      <div className="flex flex-col gap-3">
        <h1 className="text-h2">{t('login.title')}</h1>
        <p className="font-body text-body text-(--color-text-secondary)">
          {t('login.subtitle')}
        </p>
      </div>

      {sent ? (
        <Alert variant="success" title={t('login.sentTitle')}>
          {t('login.sent', { email })}
        </Alert>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <TextInput
            label={t('login.email')}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Checkbox
            label={
              <span>
                {t('login.accept')}{' '}
                <a
                  href="/privacy"
                  className="underline"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/privacy');
                  }}
                >
                  {t('login.acceptLink')}
                </a>
              </span>
            }
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          {error && <Alert variant="error">{error}</Alert>}
          <Button type="submit" disabled={pending || !accepted || !email}>
            {pending ? t('login.sending') : t('login.submit')}
          </Button>
        </form>
      )}
    </div>
  );
}
