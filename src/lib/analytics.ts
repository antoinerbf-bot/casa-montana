import { business } from './business';

export type AnalyticsEvent =
  | 'reservation_start'
  | 'reservation_request_submitted'
  | 'reservation_confirmed'
  | 'menu_view'
  | 'event_view'
  | 'directions_click'
  | 'phone_click'
  | 'instagram_click'
  | 'share_click'
  | 'calendar_download';

type Params = Record<string, string | number | boolean | undefined>;

const CONSENT_KEY = 'cm_consent_v1';
export type ConsentValue = 'granted' | 'denied' | null;

export function getConsent(): ConsentValue {
  if (typeof window === 'undefined') return null;
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

let gaLoaded = false;
function loadGa4(id: string) {
  if (gaLoaded || typeof document === 'undefined' || !id) return;
  gaLoaded = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  const inline = document.createElement('script');
  inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${id.replace(/'/g, '')}',{anonymize_ip:true});`;
  document.head.appendChild(inline);
}

export function setConsent(value: 'granted' | 'denied') {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* stockage indisponible : le choix s'applique pour la session */
  }
  window.dispatchEvent(new CustomEvent('cm:consent', { detail: value }));
  if (value === 'granted') {
    const id = business.features.analyticsGa4Id;
    if (id) {
      loadGa4(id);
      if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: 'granted' });
    }
  } else if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', { analytics_storage: 'denied' });
  }
}

/** Envoie un événement uniquement si l'identifiant GA4 est configuré ET le consentement accordé. */
export function track(name: AnalyticsEvent, params: Params = {}) {
  if (typeof window === 'undefined') return;
  if (getConsent() !== 'granted') return;
  const id = business.features.analyticsGa4Id;
  if (!id) return;
  if (!gaLoaded) loadGa4(id);
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') w.gtag('event', name, params);
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}
