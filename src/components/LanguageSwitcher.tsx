import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { LANGS, useI18n, type Lang } from '../i18n';
import { Flag } from './Flag';

/** Sélecteur de langue avec drapeaux (FR / EN / NL). */
export function LanguageSwitcher({ variant = 'head' }: { variant?: 'head' | 'panel' }) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);
  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  useEffect(() => {
    if (!open) return;
    // À l'ouverture, placer le focus sur la langue active (navigation clavier).
    const active = menuRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    const first = menuRef.current?.querySelector<HTMLButtonElement>('button');
    (active ?? first)?.focus();

    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function choose(code: Lang) {
    setOpen(false);
    if (code !== lang) setLang(code);
    else btnRef.current?.focus();
  }

  function onMenuKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button'));
    if (!buttons.length) return;
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      buttons[(idx + 1) % buttons.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      buttons[(idx - 1 + buttons.length) % buttons.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      buttons[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      buttons[buttons.length - 1]?.focus();
    }
  }

  return (
    <div className={`lang-switch lang-switch--${variant} ${open ? 'is-open' : ''}`} ref={ref}>
      <button
        ref={btnRef}
        type="button"
        className="lang-switch__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.common.language} : ${current.label}`}
        onClick={() => setOpen((v) => !v)}
      >
        <Flag code={current.code} />
        <span className="lang-switch__code">{current.short}</span>
        <ChevronDown className="lang-switch__chev" aria-hidden="true" />
      </button>
      {open && (
        <ul ref={menuRef} className="lang-switch__menu" role="listbox" aria-label={t.common.language} onKeyDown={onMenuKeyDown}>
          {LANGS.map((l) => (
            <li key={l.code} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={l.code === lang}
                className={`lang-switch__opt ${l.code === lang ? 'is-active' : ''}`}
                onClick={() => choose(l.code)}
              >
                <Flag code={l.code} />
                <span>{l.label}</span>
                {l.code === lang && <Check aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
