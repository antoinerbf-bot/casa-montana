import { useEffect, useState } from 'react';
import { DAY_ORDER, formatDayHours, getBrusselsNow, getOpenState, openStatusLabel } from '../lib/hours';
import { useI18n } from '../i18n';

export function useOpenStatus() {
  const { t } = useI18n();
  const [label, setLabel] = useState<string | null>(null);
  const [today, setToday] = useState<number | null>(null);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    const update = () => {
      const now = getBrusselsNow();
      const state = getOpenState(now);
      setLabel(openStatusLabel(state, t.hours));
      setClosed(!state.open);
      setToday(now.day);
    };
    update();
    const id = window.setInterval(update, 60000);
    return () => window.clearInterval(id);
  }, [t]);
  return { label, today, closed };
}

interface HoursListProps {
  light?: boolean;
  showNote?: boolean;
  note?: string;
}

export function HoursList({ showNote = false }: HoursListProps) {
  const { t } = useI18n();
  const { label, today, closed: isClosedNow } = useOpenStatus();
  return (
    <div>
      <div className="min-h-[34px]">
        {label && <p className={`open-pill ${isClosedNow ? 'is-closed' : ''}`}>{label}</p>}
      </div>
      <ul className="hours-list" aria-label={t.hours.aria}>
        {DAY_ORDER.map((d) => {
          const closed = t.hours.days[d] && formatDayHours(d, t.hours.closed) === t.hours.closed;
          return (
            <li key={d} className={`${closed ? 'is-closed' : ''} ${today === d ? 'is-today' : ''}`}>
              <span>{t.hours.days[d]}</span>
              <span>{formatDayHours(d, t.hours.closed)}</span>
            </li>
          );
        })}
      </ul>
      {showNote && <p className="hours-note">{t.hours.note}</p>}
    </div>
  );
}

export function HoursSummary({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  return (
    <div className={className}>
      {t.footer.hoursLines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}
