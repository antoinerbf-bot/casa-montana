import type { Lang } from '../i18n';

/** Drapeaux vectoriels (pas d'emoji : rendu identique sur tous les systèmes). */
export function Flag({ code, className = '' }: { code: Lang; className?: string }) {
  const common = {
    className: `flag ${className}`.trim(),
    viewBox: '0 0 24 16',
    width: 24,
    height: 16,
    'aria-hidden': true as const,
    focusable: 'false' as const,
  };
  if (code === 'fr') {
    return (
      <svg {...common}>
        <rect width="24" height="16" fill="#fff" />
        <rect width="8" height="16" fill="#0055a4" />
        <rect x="16" width="8" height="16" fill="#ef4135" />
      </svg>
    );
  }
  if (code === 'nl') {
    return (
      <svg {...common}>
        <rect width="24" height="16" fill="#fff" />
        <rect width="24" height="5.34" fill="#ae1c28" />
        <rect y="10.66" width="24" height="5.34" fill="#21468b" />
      </svg>
    );
  }
  // Union Jack simplifié
  return (
    <svg {...common}>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0 0 L24 16 M24 0 L0 16" stroke="#c8102e" strokeWidth="1.4" />
      <path d="M12 0 V16 M0 8 H24" stroke="#fff" strokeWidth="5.2" />
      <path d="M12 0 V16 M0 8 H24" stroke="#c8102e" strokeWidth="3" />
    </svg>
  );
}
