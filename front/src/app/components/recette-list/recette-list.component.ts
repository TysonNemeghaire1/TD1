import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RecetteService } from '../../services/recette.service';
import { Recette } from '../../models/recette.model';

@Component({
  selector: 'app-recette-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recette-list.component.html',
  styleUrls: ['./recette-list.component.css']
})
export class RecetteListComponent implements OnInit {
  private recetteService = inject(RecetteService);

  recettes = signal<Recette[]>([]);
  filteredRecettes = signal<Recette[]>([]);
  selectedRecette = signal<Recette | null>(null);
  showModal = signal(false);
  isEditMode = signal(false);
  searchTerm = signal('');
  selectedCategorie = signal('');

  newRecette: Recette = this.initRecette();

  // signal pour message d'erreur affichable
  errorMessage = signal<string | null>(null);

  categories = ['entrée', 'plat', 'dessert', 'apéritif', 'boisson'];
  difficultes = ['facile', 'moyen', 'difficile'];


  ngOnInit() {
    this.loadRecettes();
  }

  initRecette(): Recette {
    return {
      titre: '',
      description: '',
      ingredients: '',
      instructions: '',
      temps_preparation: 0,
      temps_cuisson: 0,
      nombre_personnes: 0,
      difficulte: 'facile',
      categorie: 'plat',
      image_url: ''
    };
  }

  loadRecettes() {
    this.recetteService.getRecettes().subscribe({
      next: (recettes) => {
        this.recettes.set(recettes);
        this.applyFilters();
      },
      error: (error) => console.error('Erreur lors du chargement des recettes:', error)
    });
  }

  applyFilters() {
    let filtered = this.recettes();

    const search = this.searchTerm().trim().toLowerCase();
    if (search) {
      filtered = filtered.filter(r =>
        r.titre.toLowerCase().includes(search) ||
        (r.description || '').toLowerCase().includes(search)
      );
    }

    const categorie = this.selectedCategorie().trim().toLowerCase();
    if (categorie) {
      // Utiliser includes pour permettre des correspondances partielles
      filtered = filtered.filter(r => (r.categorie || '').toLowerCase().includes(categorie));
    }

    this.filteredRecettes.set(filtered);
  }

  onSearchChange(term: string) {
    this.searchTerm.set(term);
    this.applyFilters();
  }

  onCategorieChange(categorie: string) {
    this.selectedCategorie.set(categorie);
    this.applyFilters();
  }

  openCreateModal() {
    this.isEditMode.set(false);
    this.newRecette = this.initRecette();
    this.errorMessage.set(null);
    this.showModal.set(true);
  }

  openEditModal(recette: Recette) {
    this.isEditMode.set(true);
    this.newRecette = { ...recette };
    this.errorMessage.set(null);
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.newRecette = this.initRecette();
    this.errorMessage.set(null);
  }

  viewRecette(recette: Recette) {
    this.selectedRecette.set(recette);
  }

  closeDetail() {
    this.selectedRecette.set(null);
  }

  // Normalise une valeur numérique: renvoie un number ou undefined
  private normalizeNumber(value: unknown): number | undefined {
    if (value === null || value === undefined || value === '') return undefined;
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }

  saveRecette() {
    // Construction d'un payload propre pour éviter d'envoyer des chaînes vides pour des entiers
    const payload: Recette = {
      titre: (this.newRecette.titre || '').trim(),
      description: ((this.newRecette.description || '').trim() || undefined) as string | undefined,
      ingredients: (this.newRecette.ingredients || '').trim(),
      instructions: (this.newRecette.instructions || '').trim(),
      temps_preparation: this.normalizeNumber(this.newRecette.temps_preparation) as number | undefined,
      temps_cuisson: this.normalizeNumber(this.newRecette.temps_cuisson) as number | undefined,
      nombre_personnes: this.normalizeNumber(this.newRecette.nombre_personnes) as number | undefined,
      difficulte: (this.newRecette.difficulte || 'moyen') as 'facile' | 'moyen' | 'difficile',
      categorie: ((this.newRecette.categorie || '').trim() || undefined) as string | undefined,
      image_url: ((this.newRecette.image_url || '').trim() || undefined) as string | undefined
    };

    // Vérification client simple avant envoi
    if (!payload.titre || !payload.ingredients || !payload.instructions) {
      this.errorMessage.set('Le titre, les ingrédients et les instructions sont obligatoires.');
      return;
    }

    if (this.isEditMode() && this.newRecette.id) {
      this.recetteService.updateRecette(this.newRecette.id, payload).subscribe({
        next: () => {
          this.loadRecettes();
          this.closeModal();
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour:', error);
          this.errorMessage.set(error?.error?.error || error?.message || 'Erreur lors de la mise à jour');
        }
      });
    } else {
      this.recetteService.createRecette(payload).subscribe({
        next: () => {
          this.loadRecettes();
          this.closeModal();
        },
        error: (error) => {
          console.error('Erreur lors de la création:', error);
          this.errorMessage.set(error?.error?.error || error?.message || 'Erreur lors de la création');
        }
      });
    }
  }

  deleteRecette(id: number | undefined) {
    if (!id) return;

    if (confirm('Êtes-vous sûr de vouloir supprimer cette recette ?')) {
      this.recetteService.deleteRecette(id).subscribe({
        next: () => {
          this.loadRecettes();
          if (this.selectedRecette()?.id === id) {
            this.closeDetail();
          }
        },
        error: (error) => console.error('Erreur lors de la suppression:', error)
      });
    }
  }

  getDifficultyColor(difficulte?: string): string {
    switch (difficulte) {
      case 'facile': return '#10b981';
      case 'moyen': return '#f59e0b';
      case 'difficile': return '#ef4444';
      default: return '#6b7280';
    }
  }
}
