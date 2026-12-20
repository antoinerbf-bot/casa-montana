import { Share2 } from 'lucide-react';
import { track } from '../lib/analytics';
import { useI18n } from '../i18n';

interface ShareButtonProps {
  title?: string;
  text?: string;
  className?: string;
  label?: string;
  showLabel?: boolean;
}

/** Partage natif si le navigateur le permet, sinon copie du lien dans le presse-papiers. */
export function ShareButton({ title, text, className = '', label, showLabel = false }: ShareButtonProps) {
  const { t } = useI18n();
  const finalLabel = label ?? t.common.share;
  async function handleShare() {
    const url = window.location.href;
    track('share_click', { page: window.location.pathname });
    try {
      if (navigator.share) {
        await navigator.share({ title: title ?? t.common.shareTitle, text: text ?? t.common.shareText, url });
        return;
      }
    } catch {
      /* l'utilisateur a annulé le partage natif : on ne fait rien */
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      const btn = document.getElementById('share-feedback');
      if (btn) {
        btn.textContent = t.common.copied;
        const original = finalLabel;
        window.setTimeout(() => {
          btn.textContent = original;
        }, 2200);
      }
    } catch {
      window.prompt(t.common.copyPrompt, url);
    }
  }

  return (
    <button type="button" className={className} onClick={handleShare} aria-label={showLabel ? undefined : t.common.sharePage}>
      <Share2 aria-hidden="true" />
      {showLabel && <span id="share-feedback">{finalLabel}</span>}
    </button>
  );
}
