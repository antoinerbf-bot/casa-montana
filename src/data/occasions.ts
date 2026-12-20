// Occasions proposées dans le sélecteur de la page d'accueil et le formulaire de réservation.
// Les libellés et textes sont traduits dans src/i18n (clé « occasions »).

export interface Occasion {
  id: 'amis' | 'deux' | 'musique' | 'afterwork' | 'celebrer' | 'autre';
  people: number;
  image: string;
}

export const occasions: Occasion[] = [
  { id: 'amis', people: 4, image: 'people-laugh' },
  { id: 'deux', people: 2, image: 'people-couple' },
  { id: 'musique', people: 3, image: 'music-duo' },
  { id: 'afterwork', people: 6, image: 'people-smiling' },
  { id: 'celebrer', people: 8, image: 'hero-3' },
  { id: 'autre', people: 2, image: 'people-applause' },
];

export function getOccasion(id: string | null | undefined): Occasion | undefined {
  return occasions.find((o) => o.id === id);
}
