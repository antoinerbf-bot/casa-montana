import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhoto } from '../data/photos';
import { Pic } from './Pic';
import { useI18n } from '../i18n';

interface LightboxProps {
  photos: GalleryPhoto[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function Lightbox({ photos, index, onClose, onNavigate }: LightboxProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const open = index !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onNavigate((photos.length + (index ?? 0) - 1) % photos.length);
      if (e.key === 'ArrowRight') onNavigate(((index ?? 0) + 1) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, index, photos.length, onClose, onNavigate]);

  const photo = index !== null ? photos[index] : null;
  const photoText = photo ? t.photos[photo.name] : null;

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={t.lightbox.aria}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {photo && (
        <>
          <button type="button" className="lightbox__close" onClick={onClose} aria-label={t.common.close}>
            <X aria-hidden="true" />
          </button>
          <button type="button" className="lightbox__prev" onClick={() => onNavigate((index! - 1 + photos.length) % photos.length)} aria-label={t.common.prev}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <figure key={photo.name}>
            <PictureLarge name={photo.name} alt={photoText?.alt ?? ''} />
            <figcaption>
              {photoText?.caption}
              <span className="lightbox__count">
                {(index ?? 0) + 1} / {photos.length}
              </span>
            </figcaption>
          </figure>
          <button type="button" className="lightbox__next" onClick={() => onNavigate((index! + 1) % photos.length)} aria-label={t.common.next}>
            <ChevronRight aria-hidden="true" />
          </button>
        </>
      )}
    </dialog>
  );
}

function PictureLarge({ name, alt }: { name: string; alt: string }) {
  return <Pic name={name} alt={alt} sizes="(max-width: 900px) 92vw, 1100px" />;
}
