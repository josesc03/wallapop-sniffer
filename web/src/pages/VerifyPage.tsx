import { useState } from 'react';
import { Alert } from '@/components/alert';
import { Button } from '@/components/button';
import { api } from '@/lib/api';
import { navigate } from '@/lib/navigation';

/** El token solo se gasta al pulsar el botón: así los escáneres de enlaces del correo no lo consumen. */
export function VerifyPage() {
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
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 pt-12">
      <h1 className="text-h2">Sign in</h1>
      <p className="font-body text-body text-(--color-text-secondary)">
        Confirm to finish signing in on this device.
      </p>
      {error && <Alert variant="error">{error}</Alert>}
      <Button onClick={confirm} disabled={pending || !token}>
        {pending ? 'Signing in…' : 'Continue'}
      </Button>
    </div>
  );
}
