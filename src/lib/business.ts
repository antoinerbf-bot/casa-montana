import raw from '../../config/business.json';

export type DayHours = { open: string; close: string } | null;

export interface BusinessConfig {
  name: string;
  tagline: string;
  company: string;
  enterpriseNumber: string;
  address: { street: string; postalCode: string; city: string; country: string; countryCode: string };
  geo: { latitude: number; longitude: number; source: string };
  phone: string;
  email: string;
  social: { instagram: string; instagramHandle: string; facebook: string };
  hours: { note: string; days: Record<string, DayHours> };
  reservation: {
    minPeople: number;
    maxPeopleOnline: number;
    slotMinutes: number;
    lastSeatingBeforeCloseMinutes: number;
    leadTimeMinutes: number;
    maxDaysAhead: number;
    closedDates: string[];
    specialClosures: { date: string; label?: string }[];
  };
  menu: { pricesPublished: boolean; note: string };
  features: { analyticsGa4Id: string; ambienceAudioUrl: string; reservationWebhookConfigured: boolean };
  credits: { design: string; photos: string };
}

export const business = raw as BusinessConfig;

export const fullAddress = `${business.address.street}, ${business.address.postalCode} ${business.address.city}, ${business.address.country}`;
export const shortAddress = `${business.address.street}, ${business.address.postalCode} ${business.address.city}`;

export const mapsDirectionsUrl =
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent(`${business.name}, ${business.address.street}, ${business.address.postalCode} ${business.address.city}, ${business.address.country}`);

export const mapsPlaceUrl =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(`${business.name} ${business.address.street} ${business.address.postalCode} ${business.address.city}`);

/** Carte OpenStreetMap intégrée uniquement après consentement de chargement (clic). */
export const osmEmbedUrl = (() => {
  const { latitude: lat, longitude: lon } = business.geo;
  const d = 0.0035;
  const bbox = [lon - d, lat - d * 0.6, lon + d, lat + d * 0.6].map((n) => n.toFixed(5)).join('%2C');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
})();
