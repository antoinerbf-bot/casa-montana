// Programmation des événements confirmés.
// Aucun événement n'est publié ici tant qu'il n'est pas confirmé par Casa Montana.
// Pour ajouter un événement confirmé :
//   { id, title, date: '2027-01-15', startTime: '20:30', endTime: '23:30', description, image, imageAlt, bookingUrl?: '/reservation?occasion=musique' }
// Il sera alors affiché sur /evenements et compté dans le module dynamique.

export interface CasaEvent {
  id: string;
  title: string;
  /** Date ISO AAAA-MM-JJ */
  date: string;
  startTime: string;
  endTime?: string;
  description: string;
  image: string;
  imageAlt: string;
  bookingUrl?: string;
}

export const events: CasaEvent[] = [];
