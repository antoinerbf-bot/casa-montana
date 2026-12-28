// Configuration du pipeline d'images.
// Chaque entrée : clé utilisée dans le code -> fichier source dans originals/ + largeurs générées.
// Les originaux ne sont jamais servis : seules les variantes AVIF/WebP de public/images/ le sont.
const FLO = 'Photo Site internet/Photo Flo/';
const SEL = 'Photo Site internet/SELECTION CASA/';

const D = [480, 768, 1080, 1440, 1920];

export const images = [
  // Hero
  { key: 'hero-1', src: SEL + 'CASA-7.jpg', widths: [768, 1080, 1440, 1920] },
  { key: 'hero-2', src: SEL + 'CASA-43.jpg', widths: [768, 1080, 1440, 1920] },
  { key: 'hero-3', src: SEL + 'CASA-10.jpg', widths: [480, 768, 1080, 1440, 1920] },
  { key: 'hero-mobile', src: SEL + 'CASA-8.jpg', widths: [480, 768, 1080] },

  // La Casa, architecture, façade
  { key: 'casa-logo-wall', src: FLO + 'FLOD1296.jpeg', widths: [480, 768, 1080] },
  { key: 'casa-lamps', src: FLO + 'FLOD1107.jpeg', widths: [480, 768, 1080] },
  { key: 'casa-interior', src: SEL + 'CASA-41.jpg', widths: [768, 1080, 1440, 1920] },
  { key: 'casa-logo-sign', src: SEL + 'CASA-13.jpg', widths: [480, 768, 1080] },
  { key: 'casa-logo-plants', src: FLO + 'IMG_5158.jpeg', widths: [480, 768, 1080] },
  { key: 'casa-terrace', src: SEL + 'CASA-47.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'casa-billiard', src: SEL + 'CASA-5.jpg', widths: [768, 1080, 1440] },
  { key: 'casa-facade', src: FLO + 'FLOD1259.jpeg', widths: [480, 768, 1080, 1440] },
  { key: 'casa-facade-2', src: FLO + 'FLOD1266.jpeg', widths: [480, 768, 1080, 1440] },
  { key: 'casa-menu-card', src: FLO + 'FLOD1103.jpeg', widths: [480, 768, 1080] },
  { key: 'casa-corridor', src: FLO + 'FLOD1087.jpeg', widths: [480, 768, 1080] },

  // Aperitivo, cocktails, antipasti
  { key: 'spritz-red', src: FLO + 'IMG_5287.jpeg', widths: [480, 768, 1080] },
  { key: 'spritz-green', src: SEL + 'CASA-17.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'spritz-barrel', src: SEL + 'CASA-18.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'cocktail-amber', src: FLO + 'FLOD1143.jpeg', widths: [480, 768, 1080] },
  { key: 'cocktail-citrus', src: FLO + 'IMG_5272.jpeg', widths: [480, 768, 1080] },
  { key: 'antipasti-plating', src: SEL + 'CASA-33.jpg', widths: [480, 768, 1080] },
  { key: 'antipasti-table', src: SEL + 'CASA-32.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'cocktail-pour', src: SEL + 'CASA-34.jpg', widths: [480, 768, 1080] },
  { key: 'service-wine', src: SEL + 'CASA-35.jpg', widths: [480, 768, 1080] },
  { key: 'vini-table', src: FLO + 'FLOD1270.jpeg', widths: [480, 768, 1080, 1440] },
  { key: 'bar-chef', src: SEL + 'CASA-38.jpg', widths: [480, 768, 1080, 1440] },

  // Visages et convivialité
  { key: 'people-laugh', src: SEL + 'CASA-14.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'people-trio', src: SEL + 'CASA-50.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'people-table', src: SEL + 'CASA-29.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'people-smiling', src: SEL + 'CASA-16.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'people-couple', src: SEL + 'CASA-53.jpg', widths: [480, 768, 1080] },
  { key: 'people-women', src: SEL + 'CASA-58.jpg', widths: [480, 768, 1080] },
  { key: 'people-smile', src: SEL + 'CASA-59.jpg', widths: [480, 768, 1080] },
  { key: 'people-applause', src: SEL + 'CASA-45.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'people-crowd', src: SEL + 'CASA-46.jpg', widths: [768, 1080, 1440] },
  { key: 'people-bar', src: SEL + 'CASA-51.jpg', widths: [480, 768, 1080] },

  // Musique et événements
  { key: 'music-duo', src: SEL + 'CASA-12.jpg', widths: [480, 768, 1080, 1440] },
  { key: 'music-guitar', src: SEL + 'CASA-9.jpg', widths: [480, 768, 1080] },
  { key: 'music-guitar-2', src: SEL + 'CASA-42.jpg', widths: [480, 768, 1080] },
  { key: 'music-bass', src: SEL + 'CASA-56.jpg', widths: [480, 768, 1080] },
  { key: 'music-duo-2', src: SEL + 'CASA-57.jpg', widths: [480, 768, 1080] },
  { key: 'music-dj', src: SEL + 'CASA-25.jpg', widths: [480, 768, 1080] },
  { key: 'music-dj-2', src: SEL + 'CASA-24.jpg', widths: [480, 768, 1080] },
  { key: 'music-drummer', src: SEL + 'CASA-44.jpg', widths: [480, 768, 1080] },
  { key: 'music-singer', src: SEL + 'CASA-55.jpg', widths: [480, 768, 1080] },
  { key: 'music-guitar-3', src: SEL + 'CASA-52.jpg', widths: [480, 768, 1080] },
  { key: 'music-guitar-4', src: SEL + 'CASA-1.jpg', widths: [480, 768, 1080] },
];

export const defaultWidths = D;
