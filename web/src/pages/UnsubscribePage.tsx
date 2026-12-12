import { useState } from 'react';
import { Alert } from '@/components/alert';
import { Button } from '@/components/button';
import { api, errorMessage } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export function UnsubscribePage() {
  const { t } = useI18n();
  const token = new URLSearchParams(window.location.search).get('token') ?? '';
  const [state, setState] = useState<'idle' | 'pending' | 'done'>('idle');
  const [error, setError] = useState<string>();

  async function confirm() {
    setState('pending');
    setError(undefined);
    try {
      await api.unsubscribe(token);
      setState('done');
    } catch (e) {
      setError(errorMessage(e, t));
      setState('idle');
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 pt-12">
      <h1 className="text-h2">{t('unsub.title')}</h1>
      {state === 'done' ? (
        <Alert variant="success">{t('unsub.done')}</Alert>
      ) : (
        <>
          <p className="font-body text-body text-(--color-text-secondary)">
            {t('unsub.text')}
          </p>
          {error && <Alert variant="error">{error}</Alert>}
          <Button onClick={confirm} disabled={state === 'pending' || !token}>
            {t('unsub.button')}
          </Button>
        </>
      )}
    </div>
  );
}
