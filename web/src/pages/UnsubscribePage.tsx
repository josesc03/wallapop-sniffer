import { useState } from 'react';
import { Alert } from '@/components/alert';
import { Button } from '@/components/button';
import { api } from '@/lib/api';

export function UnsubscribePage() {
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
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setState('idle');
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 pt-12">
      <h1 className="text-h2">Stop watching this item</h1>
      {state === 'done' ? (
        <Alert variant="success">Done. You will not get more emails about this item.</Alert>
      ) : (
        <>
          <p className="font-body text-body text-(--color-text-secondary)">
            We will delete this alert and stop emailing you about it.
          </p>
          {error && <Alert variant="error">{error}</Alert>}
          <Button onClick={confirm} disabled={state === 'pending' || !token}>
            Unsubscribe
          </Button>
        </>
      )}
    </div>
  );
}
