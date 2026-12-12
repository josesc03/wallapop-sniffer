import { useEffect, useState, type FormEvent } from 'react';
import { Alert as InlineAlert } from '@/components/alert';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Drawer } from '@/components/drawer';
import { Modal } from '@/components/modal';
import { TextInput } from '@/components/text-input';
import { useToast } from '@/components/toast';
import { api, type Alert, type ItemPreview } from '@/lib/api';

const euro = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' });

export function DashboardPage() {
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Alert | null>(null);

  // Subir `version` vuelve a cargar la lista
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    let active = true;
    api
      .listAlerts()
      .then((list) => {
        if (active) setAlerts(list);
      })
      .catch((e: unknown) => {
        if (active) {
          toast({ variant: 'error', message: e instanceof Error ? e.message : 'Could not load alerts.' });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [version, toast]);

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await api.deleteAlert(toDelete.id);
      toast({ variant: 'success', message: 'Alert deleted.' });
      setToDelete(null);
      reload();
    } catch (e) {
      toast({ variant: 'error', message: e instanceof Error ? e.message : 'Could not delete.' });
    }
  }

  return (
    <div className="flex flex-col gap-8 pt-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-h2">Your alerts</h1>
        <Button onClick={() => setDrawerOpen(true)}>New alert</Button>
      </div>

      {loading ? (
        <p className="font-body text-body text-(--color-text-secondary)">Loading…</p>
      ) : alerts.length === 0 ? (
        <InlineAlert variant="info" title="No alerts yet">
          Create one with a Wallapop item link and the price you want to pay.
        </InlineAlert>
      ) : (
        <ul className="flex flex-col gap-4">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex flex-col gap-3 rounded-lg border-(length:--border-subtle-width) border-(--color-border-subtle) bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <a
                  href={alert.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="truncate font-display text-h4 underline-offset-2 hover:underline"
                >
                  {alert.title}
                </a>
                <p className="font-body text-body-sm text-(--color-text-secondary)">
                  Target {euro.format(alert.target_price)}
                  {alert.last_price != null && ` · last seen ${euro.format(alert.last_price)}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={alert.status === 'active' ? 'primary' : 'secondary'}>
                  {alert.status === 'active' ? 'Watching' : 'Item removed'}
                </Badge>
                <Button variant="ghost" onClick={() => setToDelete(alert)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <NewAlertDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onCreated={() => {
          toast({ variant: 'success', message: 'Alert created. We will email you.' });
          setDrawerOpen(false);
          reload();
        }}
      />

      <Modal
        open={toDelete != null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete this alert?"
        description={toDelete?.title}
        actions={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <Button onClick={confirmDelete}>Delete</Button>
          </>
        }
      />
    </div>
  );
}

interface NewAlertDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

/** Paso 1: se comprueba el artículo en el servidor. Paso 2: se fija el precio objetivo. */
function NewAlertDrawer({ open, onOpenChange, onCreated }: NewAlertDrawerProps) {
  const [url, setUrl] = useState('');
  const [item, setItem] = useState<ItemPreview | null>(null);
  const [target, setTarget] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  function reset(next: boolean) {
    onOpenChange(next);
    if (!next) {
      setUrl('');
      setItem(null);
      setTarget('');
      setError(undefined);
    }
  }

  async function check(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(undefined);
    try {
      const preview = await api.probe(url);
      setItem(preview);
      setTarget(String(Math.max(1, Math.floor(preview.price * 0.9))));
    } catch (e) {
      setItem(null);
      setError(e instanceof Error ? e.message : 'Could not check the item.');
    } finally {
      setPending(false);
    }
  }

  async function create(event: FormEvent) {
    event.preventDefault();
    if (!item) return;
    setPending(true);
    setError(undefined);
    try {
      await api.createAlert(item.url, Number(target));
      reset(false);
      onCreated();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the alert.');
    } finally {
      setPending(false);
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={reset}
      title="New alert"
      description="Paste the link of a Wallapop item."
    >
      <div className="flex flex-col gap-6 px-6 pb-8">
        <form onSubmit={check} className="flex flex-col gap-4" noValidate>
          <TextInput
            label="Item link"
            type="url"
            placeholder="https://wallapop.com/item/…"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setItem(null);
            }}
          />
          {!item && (
            <Button type="submit" disabled={pending || !url}>
              {pending ? 'Checking…' : 'Check item'}
            </Button>
          )}
        </form>

        {item && (
          <form onSubmit={create} className="flex flex-col gap-4">
            <InlineAlert variant="success" title={item.title}>
              Current price: {euro.format(item.price)}
            </InlineAlert>
            <TextInput
              label="Target price (EUR)"
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              hint="We email you when the price drops to this value or lower."
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <Button type="submit" disabled={pending || !(Number(target) > 0)}>
              {pending ? 'Creating…' : 'Create alert'}
            </Button>
          </form>
        )}

        {error && <InlineAlert variant="error">{error}</InlineAlert>}
      </div>
    </Drawer>
  );
}
