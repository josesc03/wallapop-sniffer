import { useEffect, useState } from 'react';
import { Button } from '@/components/button';
import { DropdownMenu } from '@/components/dropdown-menu';
import { Layout } from '@/components/Layout';
import { Modal } from '@/components/modal';
import { useToast } from '@/components/toast';
import { api, errorMessage } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { navigate, usePath } from '@/lib/navigation';
import { DashboardPage } from '@/pages/DashboardPage';
import { LoginPage } from '@/pages/LoginPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { UnsubscribePage } from '@/pages/UnsubscribePage';
import { VerifyPage } from '@/pages/VerifyPage';

type Session = { state: 'loading' } | { state: 'out' } | { state: 'in'; email: string };

export function App() {
  const path = usePath();
  const { toast } = useToast();
  const { t } = useI18n();
  const [session, setSession] = useState<Session>({ state: 'loading' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Se vuelve a consultar la sesión cada vez que cambia la ruta (p. ej. tras verificar el enlace)
  useEffect(() => {
    api
      .me()
      .then((me) => setSession({ state: 'in', email: me.email }))
      .catch(() => setSession({ state: 'out' }));
  }, [path]);

  async function signOut() {
    await api.logout();
    setSession({ state: 'out' });
    navigate('/');
  }

  async function deleteAccount() {
    try {
      await api.deleteAccount();
      setConfirmDelete(false);
      setSession({ state: 'out' });
      toast({ variant: 'success', message: t('account.deleted') });
      navigate('/');
    } catch (e) {
      toast({ variant: 'error', message: errorMessage(e, t) });
    }
  }

  const accountMenu =
    session.state === 'in' ? (
      <DropdownMenu
        align="end"
        trigger={<Button variant="secondary">{session.email}</Button>}
        items={[
          { label: t('account.signOut'), onSelect: () => void signOut() },
          { label: t('account.delete'), destructive: true, onSelect: () => setConfirmDelete(true) },
        ]}
      />
    ) : undefined;

  let page;
  if (path === '/privacy') page = <PrivacyPage />;
  else if (path === '/auth/verify') page = <VerifyPage />;
  else if (path === '/unsubscribe') page = <UnsubscribePage />;
  else if (session.state === 'loading') page = null;
  else page = session.state === 'in' ? <DashboardPage /> : <LoginPage />;

  return (
    <Layout actions={accountMenu}>
      {page}
      <Modal
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t('account.deleteTitle')}
        description={t('account.deleteDesc')}
        closeLabel={t('modal.close')}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              {t('dash.cancel')}
            </Button>
            <Button onClick={() => void deleteAccount()}>{t('account.deleteConfirm')}</Button>
          </>
        }
      />
    </Layout>
  );
}
