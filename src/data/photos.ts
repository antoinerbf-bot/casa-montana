export type GalleryCategory = 'aperitivo' | 'casa' | 'visages' | 'musique';

export interface GalleryPhoto {
  name: string;
  category: GalleryCategory;
}

// Photographies réelles fournies par Casa Montana (dossier Photo Flo / SELECTION CASA).
// Les légendes et textes alternatifs sont traduits dans src/i18n (clé « photos »).
export const galleryPhotos: GalleryPhoto[] = [
  // Aperitivo, boissons, cuisine
  { name: 'spritz-red', category: 'aperitivo' },
  { name: 'spritz-barrel', category: 'aperitivo' },
  { name: 'spritz-green', category: 'aperitivo' },
  { name: 'cocktail-amber', category: 'aperitivo' },
  { name: 'cocktail-citrus', category: 'aperitivo' },
  { name: 'cocktail-pour', category: 'aperitivo' },
  { name: 'service-wine', category: 'aperitivo' },
  { name: 'antipasti-table', category: 'aperitivo' },
  { name: 'antipasti-plating', category: 'aperitivo' },
  { name: 'bar-chef', category: 'aperitivo' },

  // La Casa, architecture, terrasse
  { name: 'hero-1', category: 'casa' },
  { name: 'hero-2', category: 'casa' },
  { name: 'casa-interior', category: 'casa' },
  { name: 'casa-lamps', category: 'casa' },
  { name: 'casa-logo-wall', category: 'casa' },
  { name: 'casa-logo-sign', category: 'casa' },
  { name: 'casa-logo-plants', category: 'casa' },
  { name: 'casa-facade', category: 'casa' },
  { name: 'casa-facade-2', category: 'casa' },
  { name: 'casa-terrace', category: 'casa' },
  { name: 'casa-billiard', category: 'casa' },
  { name: 'casa-corridor', category: 'casa' },

  // Visages et convivialité
  { name: 'people-trio', category: 'visages' },
  { name: 'people-laugh', category: 'visages' },
  { name: 'people-table', category: 'visages' },
  { name: 'people-smiling', category: 'visages' },
  { name: 'people-couple', category: 'visages' },
  { name: 'people-women', category: 'visages' },
  { name: 'people-smile', category: 'visages' },
  { name: 'people-applause', category: 'visages' },
  { name: 'people-crowd', category: 'visages' },
  { name: 'people-bar', category: 'visages' },

  // Musique
  { name: 'music-duo', category: 'musique' },
  { name: 'music-guitar', category: 'musique' },
  { name: 'music-guitar-2', category: 'musique' },
  { name: 'music-bass', category: 'musique' },
  { name: 'music-duo-2', category: 'musique' },
  { name: 'music-dj', category: 'musique' },
  { name: 'music-dj-2', category: 'musique' },
  { name: 'music-drummer', category: 'musique' },
  { name: 'music-singer', category: 'musique' },
  { name: 'music-guitar-3', category: 'musique' },
  { name: 'music-guitar-4', category: 'musique' },
];

export function getPhoto(name: string): GalleryPhoto | undefined {
  return galleryPhotos.find((p) => p.name === name);
}
