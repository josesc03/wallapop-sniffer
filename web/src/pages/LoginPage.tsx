import { useState, type FormEvent } from 'react';
import { Alert } from '@/components/alert';
import { Button } from '@/components/button';
import { Checkbox } from '@/components/checkbox';
import { TextInput } from '@/components/text-input';
import { api } from '@/lib/api';
import { navigate } from '@/lib/navigation';

export function LoginPage() {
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
      await api.requestLink(email, accepted);
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8 pt-12">
      <div className="flex flex-col gap-3">
        <h1 className="text-h2">Know when the price drops</h1>
        <p className="font-body text-body text-(--color-text-secondary)">
          Paste a Wallapop item, set your target price and we email you when it gets there. No
          password: we send you a sign-in link.
        </p>
      </div>

      {sent ? (
        <Alert variant="success" title="Check your inbox">
          We sent a sign-in link to {email}. It works once and expires in 15 minutes.
        </Alert>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Checkbox
            label={
              <span>
                I accept the{' '}
                <a
                  href="/privacy"
                  className="underline"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/privacy');
                  }}
                >
                  privacy policy
                </a>
              </span>
            }
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          {error && <Alert variant="error">{error}</Alert>}
          <Button type="submit" disabled={pending || !accepted || !email}>
            {pending ? 'Sending…' : 'Email me a sign-in link'}
          </Button>
        </form>
      )}
    </div>
  );
}
