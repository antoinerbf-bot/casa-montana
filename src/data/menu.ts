// Carte de Casa Montana.
// IMPORTANT : seules les catégories confirmées par les sources officielles sont publiées.
// Aucun prix ni produit précis n'est inventé. Les textes (titre, sous-titre, intro,
// points forts, allergènes) sont traduits dans src/i18n (clé « menu »).
// Pour ajouter un produit : renseigner `items` ci-dessous avec un prix confirmé.

export interface MenuItem {
  name: string;
  description?: string;
  price?: string | null;
  allergens?: string[];
}

export interface MenuCategory {
  id: 'aperitivo' | 'cocktails' | 'vini' | 'antipasti';
  image: string;
  items?: MenuItem[];
}

export const menuCategories: MenuCategory[] = [
  { id: 'aperitivo', image: 'spritz-green' },
  { id: 'cocktails', image: 'cocktail-amber' },
  { id: 'vini', image: 'service-wine' },
  { id: 'antipasti', image: 'antipasti-table' },
];
