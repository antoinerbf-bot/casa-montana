import { business, type DayHours } from './business';
import { fmt, type Dict } from '../i18n';

export const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // affichage : lundi -> dimanche

/** "16:00" -> 960 ; une fermeture après minuit ("01:00") devient 1500 (25:00). */
export function parseTimeToMinutes(value: string, openMinutes?: number): number {
  const [h, m] = value.split(':').map((n) => parseInt(n, 10));
  let total = (h || 0) * 60 + (m || 0);
  if (openMinutes !== undefined && total <= openMinutes) total += 24 * 60;
  return total;
}

export function getDayHours(day: number): DayHours {
  return (business.hours.days[String(day)] ?? null) as DayHours;
}

/** [{ open: 960, close: 1560 }] ou null */
export function getDayRange(day: number): { open: number; close: number } | null {
  const d = getDayHours(day);
  if (!d) return null;
  const open = parseTimeToMinutes(d.open);
  const close = parseTimeToMinutes(d.close, open);
  return { open, close };
}

export function formatMinutes(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, '0')}h${mm ? String(mm).padStart(2, '0') : ''}`;
}

export function formatDayHours(day: number, closedLabel = 'Fermé'): string {
  const range = getDayRange(day);
  if (!range) return closedLabel;
  return `${formatMinutes(range.open)} – ${formatMinutes(range.close)}`;
}

export function formatShortRange(day: number, closedLabel = 'Fermé'): string {
  const range = getDayRange(day);
  if (!range) return closedLabel;
  return `${String(Math.floor(range.open / 60)).padStart(2, '0')}h – ${String(Math.floor((range.close % 1440) / 60)).padStart(2, '0')}h`;
}

export interface BrusselsNow {
  /** 0 = dimanche … 6 = samedi */
  day: number;
  minutes: number;
  /** Date locale AAAA-MM-JJ */
  date: string;
}

export function getBrusselsNow(date: Date = new Date()): BrusselsNow {
  try {
    const fmtDate = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Brussels',
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
    const parts = fmtDate.formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      day: map[get('weekday')] ?? date.getDay(),
      minutes: parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10),
      date: `${get('year')}-${get('month')}-${get('day')}`,
    };
  } catch {
    return {
      day: date.getDay(),
      minutes: date.getHours() * 60 + date.getMinutes(),
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    };
  }
}

export interface OpenState {
  open: boolean;
  /** Fin de service en minutes (peut dépasser 1440) si ouvert */
  until?: number;
  /** Prochaine ouverture : dans combien de jours (0 = aujourd'hui) et heure d'ouverture */
  nextOffsetDays?: number;
  nextOpen?: number;
}

export function getOpenState(now: BrusselsNow): OpenState {
  const today = getDayRange(now.day);
  const yesterday = getDayRange((now.day + 6) % 7);
  if (yesterday && yesterday.close > 1440 && now.minutes < yesterday.close - 1440) {
    return { open: true, until: yesterday.close };
  }
  if (today && now.minutes >= today.open && now.minutes < today.close) {
    return { open: true, until: today.close };
  }
  // Prochaine ouverture (on ignore les fermetures exceptionnelles pour ce calcul simple).
  const canOpenToday = today && now.minutes < today.open;
  let offset = canOpenToday ? 0 : 1;
  for (let i = 0; i < 7; i++) {
    const candDay = (now.day + offset + i) % 7;
    const range = getDayRange(candDay);
    if (range) return { open: false, nextOffsetDays: offset + i, nextOpen: range.open };
  }
  return { open: false };
}

export function openStatusLabel(state: OpenState, hours: Dict['hours']): string {
  if (state.open && state.until) return fmt(hours.openNow, { time: formatMinutes(state.until) });
  if (state.nextOpen !== undefined && state.nextOffsetDays !== undefined) {
    const when =
      state.nextOffsetDays === 0
        ? hours.today
        : state.nextOffsetDays === 1
          ? hours.tomorrow
          : hours.days[(getBrusselsNow().day + state.nextOffsetDays) % 7].toLowerCase();
    return fmt(hours.closedOpens, { when, time: formatMinutes(state.nextOpen) });
  }
  return hours.closed;
}
