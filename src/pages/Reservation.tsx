import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarCheck, CalendarPlus, Check, Clock, Info, MapPin, Share2, Users } from 'lucide-react';
import { Link } from '../components/LocalLink';
import { PageHero } from '../components/PageHero';
import { Pic } from '../components/Pic';
import { Reveal } from '../components/Reveal';
import { business, mapsDirectionsUrl } from '../lib/business';
import { getBrusselsNow, getDayRange } from '../lib/hours';
import { occasions, getOccasion } from '../data/occasions';
import { track } from '../lib/analytics';
import { useI18n, fmt, localeFor, type Dict, type Lang } from '../i18n';

const R = business.reservation;

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function weekdayOf(dateStr: string): number {
  return new Date(dateStr + 'T12:00:00').getDay();
}

function isClosedDate(dateStr: string): boolean {
  return R.closedDates.includes(dateStr) || R.specialClosures.some((c) => c.date === dateStr);
}

/** Créneaux disponibles pour une date (heure de Bruxelles), entre ouverture et dernière entrée avant minuit. */
function buildSlots(dateStr: string): string[] {
  if (!dateStr) return [];
  if (isClosedDate(dateStr)) return [];
  const day = weekdayOf(dateStr);
  const range = getDayRange(day);
  if (!range) return [];
  const now = getBrusselsNow();
  const last = Math.min(range.close - R.lastSeatingBeforeCloseMinutes, 24 * 60 - R.slotMinutes);
  const slots: string[] = [];
  for (let m = range.open; m <= last; m += R.slotMinutes) {
    if (dateStr === now.date && m < now.minutes + R.leadTimeMinutes) continue;
    slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  }
  return slots;
}

function formatDate(dateStr: string, lang: Lang): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  return new Intl.DateTimeFormat(localeFor(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

function formatTime(time: string): string {
  return time.replace(':', 'h');
}

/** Horodatage iCalendar (heure locale de Bruxelles) : AAAA-MM-JJThhmmss. */
function icsStamp(dateStr: string, time: string, addMinutes = 0): string {
  const d = new Date(`${dateStr}T${time}:00Z`);
  d.setUTCMinutes(d.getUTCMinutes() + addMinutes);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (m) => '\\' + m);
}

/** Fichier .ics d'aperçu : la demande n'est pas encore confirmée, le rappel le précise. */
function buildIcs(date: string, time: string, summary: string, description: string): string {
  const addr = `${business.name}, ${business.address.street}, ${business.address.postalCode} ${business.address.city}, ${business.address.country}`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Casa Montana//Reservation//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@casa-montana.vercel.app`,
    `DTSTAMP:${icsStamp(date, time)}`,
    `DTSTART;TZID=Europe/Brussels:${icsStamp(date, time)}`,
    `DTEND;TZID=Europe/Brussels:${icsStamp(date, time, 120)}`,
    `SUMMARY:${icsEscape(summary)}`,
    `LOCATION:${icsEscape(addr)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

function fieldMessage(key: string, e: Dict['reservation']['errors']): string {
  switch (key) {
    case 'people':
      return e.people;
    case 'date':
      return e.date;
    case 'time':
      return e.timeUnavailable;
    case 'firstName':
      return e.firstName;
    case 'lastName':
      return e.lastName;
    case 'email':
      return e.email;
    case 'phone':
      return e.phone;
    case 'message':
      return e.message;
    case 'consent':
      return e.consent;
    default:
      return e.formFields;
  }
}

interface FormState {
  people: string;
  date: string;
  time: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  occasion: string;
  message: string;
  consent: boolean;
  website: string; // honeypot
}

const INITIAL: FormState = {
  people: '2',
  date: '',
  time: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  occasion: '',
  message: '',
  consent: false,
  website: '',
};

type Errors = Partial<Record<keyof FormState | 'form', string>>;

export default function Reservation() {
  const { t, lang } = useI18n();
  const c = t.reservation;
  const [params] = useSearchParams();
  const today = useMemo(() => getBrusselsNow().date, []);
  const maxDate = useMemo(() => addDays(today, R.maxDaysAhead), [today]);

  const initialOccasion = params.get('occasion') ?? '';
  const initialPeople = params.get('people');
  const [form, setForm] = useState<FormState>({
    ...INITIAL,
    occasion: getOccasion(initialOccasion) ? initialOccasion : '',
    people: initialPeople === 'group' ? 'group' : initialPeople && /^([1-9]|1[0-2])$/.test(initialPeople) ? initialPeople : '2',
  });
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState('');
  const [groupRequest, setGroupRequest] = useState(false);
  const requestId = useRef<string>('');
  const stepHeading = useRef<HTMLHeadingElement | null>(null);
  const mounted = useRef(false);

  if (!requestId.current) {
    requestId.current = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  useEffect(() => {
    track('reservation_start', { from: params.get('occasion') ? 'occasion_link' : 'page_reservation', occasion: params.get('occasion') ?? '' });
  }, [params]);

  useEffect(() => {
    // Ne pas voler le focus (ni faire défiler) au premier affichage de la page.
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (step !== 4) stepHeading.current?.focus();
  }, [step]);

  const slots = useMemo(() => buildSlots(form.date), [form.date]);
  const dateClosed = Boolean(form.date) && (isClosedDate(form.date) || !getDayRange(weekdayOf(form.date)));

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === 'date') {
        const s = buildSlots(String(value));
        if (!s.includes(next.time)) next.time = '';
      }
      return next;
    });
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  }

  function validateStep1(): Errors {
    const e: Errors = {};
    const isGroup = form.people === 'group';
    if (!isGroup) {
      const n = parseInt(form.people, 10);
      if (!Number.isFinite(n) || n < R.minPeople || n > R.maxPeopleOnline) e.people = c.errors.people;
    }
    if (!form.date) e.date = c.errors.date;
    else if (form.date < today) e.date = c.errors.datePast;
    else if (form.date > maxDate) e.date = fmt(c.errors.dateMax, { n: R.maxDaysAhead });
    else if (dateClosed) e.date = c.errors.dateClosed;
    if (!form.time) e.time = c.errors.time;
    else if (!slots.includes(form.time)) e.time = c.errors.timeUnavailable;
    return e;
  }

  function validateStep2(): Errors {
    const e: Errors = {};
    if (form.firstName.trim().length < 2) e.firstName = c.errors.firstName;
    if (form.lastName.trim().length < 2) e.lastName = c.errors.lastName;
    const email = form.email.trim();
    const phone = form.phone.trim();
    if (!email && !phone) {
      e.email = c.errors.contact;
      e.phone = c.errors.contact;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = c.errors.email;
    if (phone && !/^\+?[0-9 .()-]{7,20}$/.test(phone)) e.phone = c.errors.phone;
    if (form.message.length > 600) e.message = c.errors.message;
    if (!form.consent) e.consent = c.errors.consent;
    return e;
  }

  function goStep1() {
    const e = validateStep1();
    setErrors(e);
    if (Object.keys(e).length === 0) setStep(2);
  }

  function goStep2() {
    const e = validateStep2();
    setErrors(e);
    if (Object.keys(e).length === 0) setStep(3);
  }

  async function submit() {
    if (submitting) return;
    const e = { ...validateStep1(), ...validateStep2() };
    if (Object.keys(e).length > 0) {
      setErrors(e);
      setStep(e.firstName || e.lastName || e.email || e.phone || e.consent || e.message ? 2 : 1);
      return;
    }
    setSubmitting(true);
    setErrors({});
    const isGroup = form.people === 'group';
    const peopleNumber = isGroup ? R.maxPeopleOnline + 1 : parseInt(form.people, 10);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          requestId: requestId.current,
          people: peopleNumber,
          group: isGroup,
          date: form.date,
          time: form.time,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          occasion: form.occasion,
          message: form.message.trim(),
          consent: form.consent,
          lang,
          website: form.website,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; reference?: string; error?: string; fields?: Record<string, string> } | null;
      if (!res.ok || !data?.ok || !data.reference) {
        if (data?.fields) {
          const next: Errors = {};
          Object.keys(data.fields).forEach((key) => {
            if (key in INITIAL) next[key as keyof FormState] = fieldMessage(key, c.errors);
          });
          next.form = c.errors.formFields;
          setErrors(next);
          const contactKeys = ['firstName', 'lastName', 'email', 'phone', 'consent', 'message'];
          setStep(Object.keys(data.fields).some((k) => contactKeys.includes(k)) ? 2 : 1);
        } else {
          setErrors({ form: c.errors.formGeneric });
        }
        return;
      }
      setReference(data.reference);
      setGroupRequest(isGroup);
      setStep(4);
      track('reservation_request_submitted', { people: peopleNumber, group: isGroup, occasion: form.occasion || 'none' });
    } catch {
      setErrors({ form: c.errors.network });
    } finally {
      setSubmitting(false);
    }
  }

  function resetAll() {
    setForm({ ...INITIAL });
    setErrors({});
    setReference('');
    setStep(1);
    requestId.current = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  const peopleLabel =
    form.people === 'group'
      ? fmt(c.groupLabel, { n: R.maxPeopleOnline })
      : fmt(Number(form.people) === 1 ? c.peopleLabel : c.peopleLabelPlural, { n: form.people });
  const selectedOccasion = getOccasion(form.occasion);
  const occasionLabel = selectedOccasion ? t.occasions[selectedOccasion.id].label : '—';

  return (
    <>
      <PageHero
        image="hero-3"
        alt={c.hero.alt}
        title={
          <>
            {c.hero.title1} <em>{c.hero.title2}</em>
          </>
        }
        sub={c.hero.sub}
        crumb={c.hero.crumb}
      />

      <section className="section section--cream">
        <div className="container reserve-layout">
          <Reveal className="booking-card">
            {step !== 4 && (
              <ol className="booking-steps" aria-label={c.stepsAria}>
                <li className={step === 1 ? 'is-active' : 'is-done'}>
                  <b>{step === 1 ? '1' : '✓'}</b> <span>{c.steps[0]}</span>
                </li>
                <li className={step === 2 ? 'is-active' : step > 2 ? 'is-done' : ''}>
                  <b>{step > 2 ? '✓' : '2'}</b> <span>{c.steps[1]}</span>
                </li>
                <li className={step === 3 ? 'is-active' : ''}>
                  <b>3</b> <span>{c.steps[2]}</span>
                </li>
              </ol>
            )}

            {errors.form && step !== 4 && (
              <p className="form-alert" role="alert">
                {errors.form}
              </p>
            )}

            {step === 1 && (
              <div className="booking-form">
                <h2 ref={stepHeading} tabIndex={-1}>
                  {c.step1.title}
                </h2>
                <p className="booking-form__hint">{fmt(c.step1.hint, { n: R.maxDaysAhead })}</p>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="people">{c.step1.people}</label>
                    <select id="people" value={form.people} onChange={(e) => update('people', e.target.value)} aria-invalid={Boolean(errors.people)} aria-describedby={errors.people ? 'people-error' : undefined}>
                      {Array.from({ length: R.maxPeopleOnline }, (_, i) => i + R.minPeople).map((n) => (
                        <option key={n} value={String(n)}>
                          {fmt(n > 1 ? c.step1.peopleOptionPlural : c.step1.peopleOption, { n })}
                        </option>
                      ))}
                      <option value="group">{fmt(c.step1.groupOption, { n: R.maxPeopleOnline })}</option>
                    </select>
                    {errors.people && (
                      <p className="field__error" id="people-error">
                        {errors.people}
                      </p>
                    )}
                    {form.people === 'group' && <p className="field__help">{c.step1.groupHelp}</p>}
                  </div>

                  <div className="field">
                    <label htmlFor="date">{c.step1.date}</label>
                    <input id="date" type="date" value={form.date} min={today} max={maxDate} onChange={(e) => update('date', e.target.value)} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? 'date-error' : 'date-help'} />
                    {errors.date ? (
                      <p className="field__error" id="date-error">
                        {errors.date}
                      </p>
                    ) : (
                      <p className="field__help" id="date-help">
                        {c.step1.dateHelp}
                      </p>
                    )}
                  </div>

                  <div className="field field--full">
                    <label htmlFor="time">{c.step1.time}</label>
                    <select id="time" value={form.time} onChange={(e) => update('time', e.target.value)} disabled={!form.date || dateClosed || slots.length === 0} aria-invalid={Boolean(errors.time)} aria-describedby={errors.time ? 'time-error' : 'time-help'}>
                      <option value="">{!form.date ? c.step1.timePickDate : dateClosed ? c.step1.timeClosed : slots.length === 0 ? c.step1.timeNone : c.step1.timePlaceholder}</option>
                      {slots.map((s) => (
                        <option key={s} value={s}>
                          {formatTime(s)}
                        </option>
                      ))}
                    </select>
                    {errors.time ? (
                      <p className="field__error" id="time-error">
                        {errors.time}
                      </p>
                    ) : (
                      <p className="field__help" id="time-help">
                        {fmt(c.step1.timeHelp, { n: R.slotMinutes })}
                      </p>
                    )}
                  </div>
                </div>
                <div className="booking-actions">
                  <span />
                  <button type="button" className="btn btn--primary" onClick={goStep1}>
                    {c.step1.continue} <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="booking-form">
                <h2 ref={stepHeading} tabIndex={-1}>
                  {c.step2.title}
                </h2>
                <p className="booking-form__hint">{c.step2.hint}</p>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="firstName">{c.step2.firstName}</label>
                    <input id="firstName" autoComplete="given-name" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} aria-invalid={Boolean(errors.firstName)} aria-describedby={errors.firstName ? 'firstName-error' : undefined} />
                    {errors.firstName && (
                      <p className="field__error" id="firstName-error">
                        {errors.firstName}
                      </p>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="lastName">{c.step2.lastName}</label>
                    <input id="lastName" autoComplete="family-name" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} aria-invalid={Boolean(errors.lastName)} aria-describedby={errors.lastName ? 'lastName-error' : undefined} />
                    {errors.lastName && (
                      <p className="field__error" id="lastName-error">
                        {errors.lastName}
                      </p>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="email">{c.step2.email}</label>
                    <input id="email" type="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
                    {errors.email && (
                      <p className="field__error" id="email-error">
                        {errors.email}
                      </p>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="phone">{c.step2.phone}</label>
                    <input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'phone-error' : 'phone-help'} />
                    {errors.phone ? (
                      <p className="field__error" id="phone-error">
                        {errors.phone}
                      </p>
                    ) : (
                      <p className="field__help" id="phone-help">
                        {c.step2.phoneHelp}
                      </p>
                    )}
                  </div>
                  <div className="field field--full">
                    <label htmlFor="occasion">
                      {c.step2.occasion} <span className="optional">{c.step2.optional}</span>
                    </label>
                    <select id="occasion" value={form.occasion} onChange={(e) => update('occasion', e.target.value)}>
                      <option value="">{c.step2.occasionPlaceholder}</option>
                      {occasions.map((o) => (
                        <option key={o.id} value={o.id}>
                          {t.occasions[o.id].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field field--full">
                    <label htmlFor="message">
                      {c.step2.message} <span className="optional">{c.step2.optional}</span>
                    </label>
                    <textarea id="message" maxLength={600} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder={c.step2.messagePlaceholder} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'message-error' : 'message-help'} />
                    {errors.message ? (
                      <p className="field__error" id="message-error">
                        {errors.message}
                      </p>
                    ) : (
                      <p className="field__help" id="message-help">
                        {fmt(c.step2.messageHelp, { n: form.message.length })}
                      </p>
                    )}
                  </div>
                  <div className="field field--full" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
                    <label htmlFor="website">{c.step2.honeypot}</label>
                    <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update('website', e.target.value)} />
                  </div>
                  <div className="field field--full">
                    <label className="check-field" htmlFor="consent">
                      <input id="consent" type="checkbox" checked={form.consent} onChange={(e) => update('consent', e.target.checked)} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? 'consent-error' : undefined} />
                      <span>
                        {c.step2.consentBefore}
                        <Link to="/confidentialite" className="text-link">
                          {c.step2.consentLink}
                        </Link>
                        {c.step2.consentAfter}
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="field__error" id="consent-error">
                        {errors.consent}
                      </p>
                    )}
                  </div>
                </div>
                <div className="booking-actions">
                  <button type="button" className="btn btn--outline" onClick={() => { setErrors({}); setStep(1); }}>
                    <ArrowLeft aria-hidden="true" /> {c.step2.back}
                  </button>
                  <button type="button" className="btn btn--primary" onClick={goStep2}>
                    {c.step2.review} <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="booking-form">
                <h2 ref={stepHeading} tabIndex={-1}>
                  {c.step3.title}
                </h2>
                <p className="booking-form__hint">{c.step3.hint}</p>
                <dl className="recap">
                  <div>
                    <dt>{c.step3.date}</dt>
                    <dd>{formatDate(form.date, lang)}</dd>
                  </div>
                  <div>
                    <dt>{c.step3.time}</dt>
                    <dd>{formatTime(form.time)}</dd>
                  </div>
                  <div>
                    <dt>{c.step3.people}</dt>
                    <dd>{peopleLabel}</dd>
                  </div>
                  <div>
                    <dt>{c.step3.name}</dt>
                    <dd>
                      {form.firstName} {form.lastName}
                    </dd>
                  </div>
                  {form.email && (
                    <div>
                      <dt>{c.step3.email}</dt>
                      <dd>{form.email}</dd>
                    </div>
                  )}
                  {form.phone && (
                    <div>
                      <dt>{c.step3.phone}</dt>
                      <dd>{form.phone}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{c.step3.occasion}</dt>
                    <dd>{occasionLabel}</dd>
                  </div>
                  {form.message && (
                    <div>
                      <dt>{c.step3.message}</dt>
                      <dd>{form.message}</dd>
                    </div>
                  )}
                </dl>
                <p className="field__help">
                  <Info width={14} height={14} className="inline-block align-text-bottom mr-1" aria-hidden="true" />
                  {c.step3.info}
                </p>
                <div className="booking-actions">
                  <button type="button" className="btn btn--outline" onClick={() => setStep(2)} disabled={submitting}>
                    <ArrowLeft aria-hidden="true" /> {c.step3.edit}
                  </button>
                  <button type="button" className="btn btn--primary" onClick={submit} disabled={submitting}>
                    {submitting ? c.step3.submitting : c.step3.submit} {!submitting && <ArrowRight aria-hidden="true" />}
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="booking-success">
                <div className="booking-success__icon">
                  <Check aria-hidden="true" />
                </div>
                <h2>{c.success.title}</h2>
                <p className="booking-ref">{fmt(c.success.ref, { ref: reference })}</p>
                <p>
                  {groupRequest
                    ? c.success.groupText
                    : fmt(c.success.singleText, { people: peopleLabel.toLowerCase(), date: formatDate(form.date, lang), time: formatTime(form.time) })}
                </p>
                <p>
                  <strong>{c.success.importantStrong}</strong> {c.success.important}
                  <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="text-link" onClick={() => track('instagram_click', { from: 'reservation_success' })}>
                    {c.success.instagram}
                  </a>
                  .
                </p>
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      const desc = `${peopleLabel} · ${formatDate(form.date, lang)} · ${formatTime(form.time)}\n${c.success.important}\n${business.address.street}, ${business.address.postalCode} ${business.address.city}`;
                      const ics = buildIcs(form.date, form.time, `${business.name} — ${reference}`, desc);
                      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `casa-montana-${reference}.ics`;
                      document.body.appendChild(a);
                      a.click();
                      a.remove();
                      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
                      track('calendar_download', { group: groupRequest });
                    }}
                  >
                    <CalendarPlus aria-hidden="true" /> {c.success.addCalendar}
                  </button>
                </div>
                <div className="btn-row justify-center mt-4">
                  <Link to="/" className="btn btn--outline">
                    {c.success.home}
                  </Link>
                  <button type="button" className="btn btn--primary" onClick={resetAll}>
                    {c.success.newRequest}
                  </button>
                </div>
              </div>
            )}
          </Reveal>

          <Reveal className="reserve-aside" delay={100}>
            <figure className="reserve-aside__photo">
              <Pic name="people-table" alt={c.aside.imgAlt} sizes="(max-width: 920px) 92vw, 42vw" />
            </figure>
            <h3>{c.aside.title}</h3>
            <p>{c.aside.text}</p>
            <ul>
              <li>
                <Clock width={17} height={17} aria-hidden="true" /> {c.aside.li1}
              </li>
              <li>
                <Users width={17} height={17} aria-hidden="true" /> {fmt(c.aside.li2, { n: R.maxPeopleOnline })}
              </li>
              <li>
                <CalendarCheck width={17} height={17} aria-hidden="true" /> {c.aside.li3}
              </li>
            </ul>
            <div className="btn-row">
              <a href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer" className="btn btn--outline btn--sm" onClick={() => track('directions_click', { from: 'reservation' })}>
                <MapPin aria-hidden="true" /> {t.common.directions}
              </a>
              <Link to="/la-carte" className="btn btn--outline btn--sm">
                {t.common.seeMenu}
              </Link>
            </div>
            <p className="mt-5 text-[0.8rem]">
              {c.aside.contactText}
              <Link to="/contact" className="text-link">
                {c.aside.contactLink}
              </Link>
              .
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section--espresso !py-10">
        <div className="container flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="eyebrow eyebrow--light !mb-2">{c.share.eyebrow}</p>
            <p className="m-0 max-w-[34rem] font-[var(--serif)] text-[1.35rem] italic leading-snug text-[var(--ivory)]">{c.share.text}</p>
          </div>
          <ShareButtonDark />
        </div>
      </section>
    </>
  );
}

function ShareButtonDark() {
  const { t } = useI18n();
  const c = t.reservation.share;
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    track('share_click', { page: 'reservation' });
    try {
      if (navigator.share) {
        await navigator.share({ title: t.common.shareTitle, text: c.nativeText, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* annulé */
    }
  }
  return (
    <button type="button" className="btn btn--cream btn--sm" onClick={share}>
      {copied ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
      {copied ? c.copied : c.button}
    </button>
  );
}
