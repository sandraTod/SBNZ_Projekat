import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { Recipe } from '../../model/recipe';
import { getRecipeOriginalName, getRecipePresentation, getRecipeStars } from '../../model/recipe-presentation';
import { Wine } from '../../model/wine';
import { getWinePresentation } from '../../model/wine-presentation';
import { UserService } from '../../services/user.service';
import { RecipeModalComponent } from '../recipe-modal/recipe-modal.component';

@Component({
  selector: 'app-recipes-by-wine',
  templateUrl: './recipes-by-wine.component.html',
  styleUrls: ['./recipes-by-wine.component.css']
})
export class RecipesByWineComponent implements OnInit {
  wineName = '';
  wines: Wine[] = [];
  recipes: Recipe[] = [];
  searched = false;
  searchedWineName = '';
  selectedWine: Wine | null = null;
  maxScore: number | null = null;
  loadingWines = false;
  wineLoadError = false;
  searching = false;
  searchError = false;
  readonly stars = [1, 2, 3, 4, 5];
  readonly getRecipePresentation = getRecipePresentation;
  readonly getRecipeOriginalName = getRecipeOriginalName;
  readonly getStars = getRecipeStars;
  readonly getWinePresentation = getWinePresentation;
  private searchId = 0;
  private wineRequestId = 0;
  private initialWineName = '';

  constructor(private userService: UserService, private dialog: MatDialog, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.initialWineName = this.route.snapshot.queryParamMap.get('wine')?.trim() ?? '';
    this.loadWines();
  }

  loadWines(): void {
    const requestId = ++this.wineRequestId;
    this.loadingWines = true;
    this.wineLoadError = false;
    this.userService.filterWines({}).subscribe({
      next: wines => {
        if (requestId !== this.wineRequestId) { return; }
        this.wines = wines.filter(wine => wine.name?.trim().toLowerCase() !== 'riesling');
        this.loadingWines = false;
        if (this.searched && this.searchedWineName) {
          this.selectedWine = this.wines.find(wine => wine.name?.toLowerCase() === this.searchedWineName.toLowerCase()) ?? null;
        }
        const initialWine = this.wines.find(wine => wine.name?.trim().toLowerCase() === this.initialWineName.toLowerCase());
        this.initialWineName = '';
        if (initialWine) {
          this.wineName = initialWine.name;
          this.findRecipes();
        }
      },
      error: () => {
        if (requestId !== this.wineRequestId) { return; }
        this.loadingWines = false;
        this.wineLoadError = true;
        if (this.initialWineName && this.initialWineName.toLowerCase() !== 'riesling') {
          this.wineName = this.initialWineName;
          this.initialWineName = '';
          this.findRecipes();
        }
      }
    });
  }

  onWineChange(): void {
    this.searchId++;
    this.searching = false;
    this.searched = false;
    this.searchError = false;
    this.recipes = [];
    this.selectedWine = null;
    this.maxScore = null;
  }

  findRecipes(): void {
    const wineName = this.wineName;
    if (!wineName) { return; }
    const searchId = ++this.searchId;
    this.searching = true;
    this.searched = false;
    this.searchError = false;
    this.userService.findReciperByWine(wineName).subscribe({
      next: recipes => {
        if (searchId !== this.searchId) { return; }
        this.recipes = recipes;
        this.selectedWine = this.wines.find(wine => wine.name?.toLowerCase() === wineName.toLowerCase()) ?? null;
        const scores = recipes.map(recipe => recipe.totalScore)
          .filter((score): score is number => score != null && Number.isFinite(score));
        this.maxScore = scores.length ? Math.max(...scores) : null;
        this.searchedWineName = wineName;
        this.searching = false;
        this.searched = true;
      },
      error: () => {
        if (searchId !== this.searchId) { return; }
        this.searching = false;
        this.searchError = true;
      }
    });
  }

  openRecipeDetails(recipe: Recipe): void {
    this.dialog.open(RecipeModalComponent, {
      width: '960px', maxWidth: '94vw', maxHeight: '90vh',
      panelClass: 'recipe-presentation-dialog',
      data: { recipe, wine: this.selectedWine, recommendation: true }
    });
  }
}
