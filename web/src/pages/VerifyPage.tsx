import { useState } from 'react';
import { Alert } from '@/components/alert';
import { Button } from '@/components/button';
import { api, errorMessage } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { navigate } from '@/lib/navigation';

/** El token solo se gasta al pulsar el botón: así los escáneres de enlaces del correo no lo consumen. */
export function VerifyPage() {
  const { t } = useI18n();
  const token = new URLSearchParams(window.location.search).get('token') ?? '';
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function confirm() {
    setPending(true);
    setError(undefined);
    try {
      await api.verify(token);
      navigate('/');
    } catch (e) {
      setError(errorMessage(e, t));
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 pt-12">
      <h1 className="text-h2">{t('verify.title')}</h1>
      <p className="font-body text-body text-(--color-text-secondary)">
        {t('verify.text')}
      </p>
      {error && <Alert variant="error">{error}</Alert>}
      <Button onClick={confirm} disabled={pending || !token}>
        {pending ? t('verify.working') : t('verify.button')}
      </Button>
    </div>
  );
}
