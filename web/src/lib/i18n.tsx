import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'es';

const en = {
  'layout.home': 'Wallapop Sniffer home',
  'layout.footer': 'Independent project, not affiliated with Wallapop.',
  'layout.privacy': 'Privacy policy',
  'layout.language': 'Language',
  'login.title': 'Know when the price drops',
  'login.subtitle':
    'Paste a Wallapop item, set your target price and we email you when it gets there. No password: we send you a sign-in link.',
  'login.email': 'Email',
  'login.accept': 'I accept the',
  'login.acceptLink': 'privacy policy',
  'login.sending': 'Sending…',
  'login.submit': 'Email me a sign-in link',
  'login.sentTitle': 'Check your inbox',
  'login.sent': 'We sent a sign-in link to {email}. It works once and expires in 15 minutes.',
  'verify.title': 'Sign in',
  'verify.text': 'Confirm to finish signing in on this device.',
  'verify.button': 'Continue',
  'verify.working': 'Signing in…',
  'unsub.title': 'Stop watching this item',
  'unsub.text': 'We will delete this alert and stop emailing you about it.',
  'unsub.button': 'Unsubscribe',
  'unsub.done': 'Done. You will not get more emails about this item.',
  'dash.title': 'Your alerts',
  'dash.new': 'New alert',
  'dash.loading': 'Loading…',
  'dash.emptyTitle': 'No alerts yet',
  'dash.empty': 'Create one with a Wallapop item link and the price you want to pay.',
  'dash.target': 'Target {price}',
  'dash.lastSeen': 'last seen {price}',
  'dash.watching': 'Watching',
  'dash.removed': 'Item removed',
  'dash.delete': 'Delete',
  'dash.deleted': 'Alert deleted.',
  'dash.created': 'Alert created. We will email you.',
  'dash.deleteTitle': 'Delete this alert?',
  'dash.cancel': 'Cancel',
  'drawer.title': 'New alert',
  'drawer.desc': 'Paste the link of a Wallapop item.',
  'drawer.link': 'Item link',
  'drawer.check': 'Check item',
  'drawer.checking': 'Checking…',
  'drawer.current': 'Current price: {price}',
  'drawer.target': 'Target price (EUR)',
  'drawer.hint': 'We email you when the price drops to this value or lower.',
  'drawer.create': 'Create alert',
  'drawer.creating': 'Creating…',
  'drawer.close': 'Close panel',
  'modal.close': 'Close dialog',
  'account.signOut': 'Sign out',
  'account.delete': 'Delete my account',
  'account.deleteTitle': 'Delete your account?',
  'account.deleteDesc': 'This removes your email and all your alerts. It cannot be undone.',
  'account.deleteConfirm': 'Delete everything',
  'account.deleted': 'Your account and all your data were deleted.',
  'err.generic': 'Something went wrong. Try again.',
  'err.invalid': 'Please check the data you entered.',
  'err.unauthorized': 'You are not signed in.',
  'err.privacy': 'You must accept the privacy policy.',
  'err.tooManyLinks': 'Too many requests. Try again later.',
  'err.tooManyChecks': 'Too many checks. Try again in a few minutes.',
  'err.linkInvalid': 'This link is invalid or has expired.',
  'err.limit': 'You reached the limit of active alerts.',
  'err.duplicate': 'You already have an alert for this item.',
  'err.alertNotFound': 'Alert not found.',
  'err.unsubscribeInvalid': 'Invalid unsubscribe link.',
  'err.invalid_url': 'The URL must be an https://wallapop.com/item/... link.',
  'err.not_found': 'That item does not exist or was removed.',
  'err.no_price': 'The item has no price: it may be sold or no longer available.',
  'err.unreadable': 'The page could not be read. Wallapop may have changed its layout.',
  'err.unavailable': 'Wallapop could not be reached. Try again later.',
  'privacy.title': 'Privacy policy',
  'privacy.intro':
    'Wallapop Sniffer is an independent project. It is not affiliated with, endorsed by or connected to Wallapop. The service may stop working at any time and alerts are not guaranteed.',
  'privacy.storeTitle': 'What we store',
  'privacy.store':
    'Your email address, the items you ask us to watch (link, title, target price) and the last price we saw. Nothing else. We use a single session cookie to keep you signed in and no analytics or advertising cookies.',
  'privacy.whyTitle': 'Why',
  'privacy.why':
    'Only to email you when a watched item reaches your target price or is no longer available, and to send you the sign-in link.',
  'privacy.howLongTitle': 'How long',
  'privacy.howLong':
    'Until you delete an alert or your account. Sign-in links expire after 15 minutes. Alerts for items that disappear are closed.',
  'privacy.sharingTitle': 'Sharing',
  'privacy.sharing': 'We do not sell or share your data. Emails are sent through an SMTP provider.',
  'privacy.rightsTitle': 'Your rights',
  'privacy.rights':
    'You can delete an alert from your dashboard, use the unsubscribe link in any email, or delete your account (and all your data) from the account menu. For any other request, such as access to your data, contact the operator of this instance.',
} as const;

export type MessageKey = keyof typeof en;

const es: Record<MessageKey, string> = {
  'layout.home': 'Inicio de Wallapop Sniffer',
  'layout.footer': 'Proyecto independiente, sin relación con Wallapop.',
  'layout.privacy': 'Política de privacidad',
  'layout.language': 'Idioma',
  'login.title': 'Entérate cuando baje el precio',
  'login.subtitle':
    'Pega un artículo de Wallapop, fija tu precio objetivo y te avisamos por email cuando lo alcance. Sin contraseña: te enviamos un enlace para entrar.',
  'login.email': 'Email',
  'login.accept': 'Acepto la',
  'login.acceptLink': 'política de privacidad',
  'login.sending': 'Enviando…',
  'login.submit': 'Envíame un enlace de acceso',
  'login.sentTitle': 'Revisa tu bandeja de entrada',
  'login.sent': 'Hemos enviado un enlace de acceso a {email}. Sirve una vez y caduca en 15 minutos.',
  'verify.title': 'Iniciar sesión',
  'verify.text': 'Confirma para terminar de iniciar sesión en este dispositivo.',
  'verify.button': 'Continuar',
  'verify.working': 'Entrando…',
  'unsub.title': 'Dejar de vigilar este artículo',
  'unsub.text': 'Borraremos esta alerta y dejaremos de enviarte emails sobre ella.',
  'unsub.button': 'Darme de baja',
  'unsub.done': 'Hecho. No recibirás más emails sobre este artículo.',
  'dash.title': 'Tus alertas',
  'dash.new': 'Nueva alerta',
  'dash.loading': 'Cargando…',
  'dash.emptyTitle': 'Aún no tienes alertas',
  'dash.empty': 'Crea una con el enlace de un artículo de Wallapop y el precio que quieres pagar.',
  'dash.target': 'Objetivo {price}',
  'dash.lastSeen': 'último precio {price}',
  'dash.watching': 'Vigilando',
  'dash.removed': 'Artículo eliminado',
  'dash.delete': 'Borrar',
  'dash.deleted': 'Alerta borrada.',
  'dash.created': 'Alerta creada. Te avisaremos por email.',
  'dash.deleteTitle': '¿Borrar esta alerta?',
  'dash.cancel': 'Cancelar',
  'drawer.title': 'Nueva alerta',
  'drawer.desc': 'Pega el enlace de un artículo de Wallapop.',
  'drawer.link': 'Enlace del artículo',
  'drawer.check': 'Comprobar artículo',
  'drawer.checking': 'Comprobando…',
  'drawer.current': 'Precio actual: {price}',
  'drawer.target': 'Precio objetivo (EUR)',
  'drawer.hint': 'Te avisamos cuando el precio baje a este valor o menos.',
  'drawer.create': 'Crear alerta',
  'drawer.creating': 'Creando…',
  'drawer.close': 'Cerrar panel',
  'modal.close': 'Cerrar diálogo',
  'account.signOut': 'Cerrar sesión',
  'account.delete': 'Borrar mi cuenta',
  'account.deleteTitle': '¿Borrar tu cuenta?',
  'account.deleteDesc': 'Se eliminan tu email y todas tus alertas. No se puede deshacer.',
  'account.deleteConfirm': 'Borrar todo',
  'account.deleted': 'Tu cuenta y todos tus datos se han borrado.',
  'err.generic': 'Algo ha ido mal. Inténtalo de nuevo.',
  'err.invalid': 'Revisa los datos que has introducido.',
  'err.unauthorized': 'No has iniciado sesión.',
  'err.privacy': 'Debes aceptar la política de privacidad.',
  'err.tooManyLinks': 'Demasiadas peticiones. Inténtalo más tarde.',
  'err.tooManyChecks': 'Demasiadas comprobaciones. Inténtalo en unos minutos.',
  'err.linkInvalid': 'Este enlace no es válido o ha caducado.',
  'err.limit': 'Has alcanzado el límite de alertas activas.',
  'err.duplicate': 'Ya tienes una alerta para este artículo.',
  'err.alertNotFound': 'Alerta no encontrada.',
  'err.unsubscribeInvalid': 'Enlace de baja no válido.',
  'err.invalid_url': 'La URL debe ser un enlace https://wallapop.com/item/...',
  'err.not_found': 'Ese artículo no existe o ha sido eliminado.',
  'err.no_price': 'El artículo no tiene precio: puede estar vendido o ya no estar disponible.',
  'err.unreadable': 'No se pudo leer la página. Puede que Wallapop haya cambiado su diseño.',
  'err.unavailable': 'No se pudo conectar con Wallapop. Inténtalo más tarde.',
  'privacy.title': 'Política de privacidad',
  'privacy.intro':
    'Wallapop Sniffer es un proyecto independiente. No tiene relación, respaldo ni conexión con Wallapop. El servicio puede dejar de funcionar en cualquier momento y los avisos no están garantizados.',
  'privacy.storeTitle': 'Qué guardamos',
  'privacy.store':
    'Tu dirección de email, los artículos que nos pides vigilar (enlace, título, precio objetivo) y el último precio que vimos. Nada más. Usamos una única cookie de sesión para mantenerte dentro y no usamos cookies de analítica ni de publicidad.',
  'privacy.whyTitle': 'Para qué',
  'privacy.why':
    'Solo para avisarte por email cuando un artículo vigilado alcanza tu precio objetivo o deja de estar disponible, y para enviarte el enlace de acceso.',
  'privacy.howLongTitle': 'Durante cuánto tiempo',
  'privacy.howLong':
    'Hasta que borres una alerta o tu cuenta. Los enlaces de acceso caducan a los 15 minutos. Las alertas de artículos que desaparecen se cierran.',
  'privacy.sharingTitle': 'Cesión de datos',
  'privacy.sharing': 'No vendemos ni compartimos tus datos. Los emails se envían a través de un proveedor SMTP.',
  'privacy.rightsTitle': 'Tus derechos',
  'privacy.rights':
    'Puedes borrar una alerta desde tu panel, usar el enlace de baja de cualquier email o borrar tu cuenta (y todos tus datos) desde el menú de cuenta. Para cualquier otra solicitud, como el acceso a tus datos, contacta con quien opera esta instancia.',
};

const dictionaries: Record<Lang, Record<MessageKey, string>> = { en, es };
const STORAGE_KEY = 'sniffer-lang';

function initialLang(): Lang {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'en' || stored === 'es') return stored;
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
}

type Params = Record<string, string | number>;

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, params?: Params) => string;
  /** Formatea un importe en euros con el formato del idioma activo. */
  money: (value: number) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18n>(() => {
    const dictionary = dictionaries[lang];
    const formatter = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', {
      style: 'currency',
      currency: 'EUR',
    });
    return {
      lang,
      setLang: (next) => {
        localStorage.setItem(STORAGE_KEY, next);
        setLangState(next);
      },
      t: (key, params) =>
        Object.entries(params ?? {}).reduce(
          (text, [name, replacement]) => text.replaceAll(`{${name}}`, String(replacement)),
          dictionary[key],
        ),
      money: (amount) => formatter.format(amount),
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18n {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n() must be used inside <LanguageProvider>');
  return context;
}
