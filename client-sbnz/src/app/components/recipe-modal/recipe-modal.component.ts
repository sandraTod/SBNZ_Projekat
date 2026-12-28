import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Recipe } from 'src/app/model/recipe';
import { Wine } from 'src/app/model/wine';
import { getRecipeOriginalName, getRecipePresentation, getRecipeStars } from '../../model/recipe-presentation';

@Component({
  selector: 'app-recipe-modal',
  templateUrl: './recipe-modal.component.html',
  styleUrls: ['./recipe-modal.component.css']
})
export class RecipeModalComponent implements OnInit {
   
  recipe!: Recipe;
  wine: Wine | null = null;
  isRecommendation = false;
  imageUnavailable = false;
  readonly stars = [1, 2, 3, 4, 5];
  readonly getRecipeOriginalName = getRecipeOriginalName;
  readonly getRecipePresentation = getRecipePresentation;
  constructor(@Inject(MAT_DIALOG_DATA) private data: any, public ref: MatDialogRef<RecipeModalComponent>) { }

  ngOnInit(): void {
    this.recipe = this.data.recipe;
    this.wine = this.data.wine ?? null;
    this.isRecommendation = this.data.recommendation === true;
  }

  getStars(totalScore: number | null | undefined): number {
    return getRecipeStars(totalScore);
  }

  dishIntensityLabel(value: Recipe['dishIntensity']): string {
    switch (value) {
      case 'LOW': return 'Nizak';
      case 'MEDIUM': return 'Srednji';
      case 'HIGH': return 'Visok';
      default: return 'Nije dostupno';
    }
  }

  wineBodyLabel(value: Wine['wineBody']): string {
    switch (value) {
      case 'LIGHT': return 'Lagano';
      case 'MEDIUM': return 'Srednje puno';
      case 'FULL': return 'Puno';
      default: return 'Nije dostupno';
    }
  }

  adjustmentExplanation(value: number | null | undefined): string {
    const wineLevels: Record<string, number> = { LIGHT: 0, MEDIUM: 1, FULL: 2 };
    const dishLevels: Record<string, number> = { LOW: 0, MEDIUM: 1, HIGH: 2 };
    const wineLevel = this.wine?.wineBody == null ? undefined : wineLevels[this.wine.wineBody];
    const dishLevel = this.recipe.dishIntensity == null ? undefined : dishLevels[this.recipe.dishIntensity];

    if (wineLevel !== undefined && dishLevel !== undefined) {
      switch (wineLevel - dishLevel) {
        case 0: return 'Intenzitet jela i punoća odabranog vina se lepo dopunjuju, stvarajući uravnoteženu kombinaciju.';
        case 1: return 'Odabrano vino je nešto punije u odnosu na intenzitet jela, zbog čega je usklađenost ove kombinacije nešto manja.';
        case -1: return 'Jelo je nešto intenzivnije u odnosu na punoću odabranog vina, zbog čega je usklađenost ove kombinacije nešto manja.';
        case 2: return 'Odabrano vino može nadjačati nežniji ukus jela, zbog čega ova kombinacija ima nižu ocenu kompatibilnosti.';
        case -2: return 'Intenzivan ukus jela može nadjačati karakter laganog vina, zbog čega ova kombinacija ima nižu ocenu kompatibilnosti.';
      }
    }

    switch (value) {
      case 15: return 'Intenzitet jela i punoća odabranog vina se poklapaju, zbog čega je recept dobio dodatnih 15 bodova.';
      case -15: return 'Intenzitet jela i punoća odabranog vina se razlikuju za jedan nivo, zbog čega je bodovanje umanjeno za 15 bodova.';
      case -30: return 'Intenzitet jela i punoća odabranog vina se razlikuju za dva nivoa, zbog čega je bodovanje umanjeno za 30 bodova.';
      default: return 'Obrazloženje intenziteta nije dostupno.';
    }
  }

}
