import manifest from '../data/images.generated.json';

type ManifestEntry = { width: number; height: number; widths: number[]; sizes?: { w: number; h: number }[] };
const IMAGES = manifest as unknown as Record<string, ManifestEntry>;

interface PicProps {
  name: string;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  /** Première image visible : chargement prioritaire, pas de lazy */
  priority?: boolean;
  style?: React.CSSProperties;
}

function buildSrcSet(name: string, widths: number[], ext: 'avif' | 'webp'): string {
  return widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(', ');
}

/**
 * Image responsive authentique : AVIF + WebP, plusieurs largeurs, dimensions explicites.
 * Les originaux haute définition ne sont jamais servis.
 */
export function Pic({ name, alt, sizes = '100vw', className, imgClassName, priority = false, style }: PicProps) {
  const info = IMAGES[name];
  if (!info) {
    return (
      <img
        src={`/images/${name}-1080.webp`}
        alt={alt}
        width={1200}
        height={800}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={imgClassName}
        style={style}
      />
    );
  }
  const widths = info.widths;
  const fallback = widths.find((w) => w >= 1080) ?? widths[widths.length - 1];
  const fallbackSize = info.sizes?.find((s) => s.w === fallback);
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={buildSrcSet(name, widths, 'avif')} sizes={sizes} />
      <img
        src={`/images/${name}-${fallback}.webp`}
        srcSet={buildSrcSet(name, widths, 'webp')}
        sizes={sizes}
        alt={alt}
        width={fallbackSize?.w ?? info.width}
        height={fallbackSize?.h ?? info.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={imgClassName}
        style={style}
      />
    </picture>
  );
}
