/**
 * Sceau rond de la marque : le médaillon du logo, cerclé d'or.
 * Décoratif : utilisé comme ornement (bas de section, passage plein écran, appel à l'action).
 */
export function Seal({ className = '' }: { className?: string }) {
  return (
    <span className={`seal ${className}`.trim()} aria-hidden="true">
      <img src="/brand/logo-320.png" alt="" width={96} height={96} loading="lazy" />
    </span>
  );
}
