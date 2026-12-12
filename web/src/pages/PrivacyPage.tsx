import { type MessageKey, useI18n } from '@/lib/i18n';

const SECTIONS: { title: MessageKey; body: MessageKey }[] = [
  { title: 'privacy.storeTitle', body: 'privacy.store' },
  { title: 'privacy.whyTitle', body: 'privacy.why' },
  { title: 'privacy.howLongTitle', body: 'privacy.howLong' },
  { title: 'privacy.sharingTitle', body: 'privacy.sharing' },
  { title: 'privacy.rightsTitle', body: 'privacy.rights' },
];

export function PrivacyPage() {
  const { t } = useI18n();
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-5 pt-8 font-body text-body">
      <h1 className="text-h2">{t('privacy.title')}</h1>
      <p className="text-(--color-text-secondary)">{t('privacy.intro')}</p>
      {SECTIONS.map(({ title, body }) => (
        <section key={title} className="flex flex-col gap-2">
          <h2 className="text-h4">{t(title)}</h2>
          <p>{t(body)}</p>
        </section>
      ))}
    </article>
  );
}
