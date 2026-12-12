import { useEffect, useState, type FormEvent } from 'react';
import { Alert as InlineAlert } from '@/components/alert';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Drawer } from '@/components/drawer';
import { Modal } from '@/components/modal';
import { TextInput } from '@/components/text-input';
import { useToast } from '@/components/toast';
import { api, errorMessage, type Alert, type ItemPreview } from '@/lib/api';
import { useI18n } from '@/lib/i18n';

export function DashboardPage() {
  const { toast } = useToast();
  const { t, money } = useI18n();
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
        if (active) toast({ variant: 'error', message: errorMessage(e, t) });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [version, toast, t]);

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await api.deleteAlert(toDelete.id);
      toast({ variant: 'success', message: t('dash.deleted') });
      setToDelete(null);
      reload();
    } catch (e) {
      toast({ variant: 'error', message: errorMessage(e, t) });
    }
  }

  return (
    <div className="flex flex-col gap-8 pt-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-h2">{t('dash.title')}</h1>
        <Button onClick={() => setDrawerOpen(true)}>{t('dash.new')}</Button>
      </div>

      {loading ? (
        <p className="font-body text-body text-(--color-text-secondary)">{t('dash.loading')}</p>
      ) : alerts.length === 0 ? (
        <InlineAlert variant="info" title={t('dash.emptyTitle')}>
          {t('dash.empty')}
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
                  {t('dash.target', { price: money(alert.target_price) })}
                  {alert.last_price != null &&
                    ` · ${t('dash.lastSeen', { price: money(alert.last_price) })}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={alert.status === 'active' ? 'primary' : 'secondary'}>
                  {alert.status === 'active' ? t('dash.watching') : t('dash.removed')}
                </Badge>
                <Button variant="ghost" onClick={() => setToDelete(alert)}>
                  {t('dash.delete')}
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
          toast({ variant: 'success', message: t('dash.created') });
          setDrawerOpen(false);
          reload();
        }}
      />

      <Modal
        open={toDelete != null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={t('dash.deleteTitle')}
        description={toDelete?.title}
        closeLabel={t('modal.close')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              {t('dash.cancel')}
            </Button>
            <Button onClick={confirmDelete}>{t('dash.delete')}</Button>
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
  const { t, lang, money } = useI18n();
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
      setError(errorMessage(e, t));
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
      await api.createAlert(item.url, Number(target), lang);
      reset(false);
      onCreated();
    } catch (e) {
      setError(errorMessage(e, t));
    } finally {
      setPending(false);
    }
  }

  return (
    <Drawer
      open={open}
      onOpenChange={reset}
      title={t('drawer.title')}
      description={t('drawer.desc')}
      closeLabel={t('drawer.close')}
    >
      <div className="flex flex-col gap-6 px-6 pb-8">
        <form onSubmit={check} className="flex flex-col gap-4" noValidate>
          <TextInput
            label={t('drawer.link')}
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
              {pending ? t('drawer.checking') : t('drawer.check')}
            </Button>
          )}
        </form>

        {item && (
          <form onSubmit={create} className="flex flex-col gap-4">
            <InlineAlert variant="success" title={item.title}>
              {t('drawer.current', { price: money(item.price) })}
            </InlineAlert>
            <TextInput
              label={t('drawer.target')}
              type="number"
              inputMode="decimal"
              min="1"
              step="0.01"
              hint={t('drawer.hint')}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <Button type="submit" disabled={pending || !(Number(target) > 0)}>
              {pending ? t('drawer.creating') : t('drawer.create')}
            </Button>
          </form>
        )}

        {error && <InlineAlert variant="error">{error}</InlineAlert>}
      </div>
    </Drawer>
  );
}
