export interface Recette {
  id?: number;
  titre: string;
  description?: string;
  ingredients: string;
  instructions: string;
  temps_preparation?: number;
  temps_cuisson?: number;
  nombre_personnes?: number;
  difficulte?: 'facile' | 'moyen' | 'difficile';
  categorie?: string;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
}

