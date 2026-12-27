import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs/operators';
import { Wine } from '../../model/wine';
import { getWineCharacteristics, getWineIngredientGroups } from '../../model/wine-display';
import { getWinePresentation } from '../../model/wine-presentation';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-wine-presentation-modal',
  templateUrl: './wine-presentation-modal.component.html'
})
export class WinePresentationModalComponent implements OnInit {
  readonly presentation = getWinePresentation(this.wine.name);
  readonly characteristics = getWineCharacteristics(this.wine, true);
  ingredientGroups = getWineIngredientGroups(this.wine);
  imageUnavailable = false;
  ingredientsLoading = false;
  ingredientsUnavailable = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public readonly wine: Wine,
    public readonly dialogRef: MatDialogRef<WinePresentationModalComponent>,
    private readonly userService: UserService
  ) {}

  ngOnInit(): void {
    if (this.wine.isDessert || [this.wine.meatList, this.wine.sauceList, this.wine.spiceList].every(Array.isArray)) { return; }
    this.ingredientsLoading = true;
    this.userService.filterWines({}).pipe(take(1)).subscribe({
      next: wines => {
        const fullWine = wines.find(item => this.wine.id != null && item.id === this.wine.id)
          ?? wines.find(item => item.name?.toLowerCase() === this.wine.name?.toLowerCase());
        if (fullWine && [fullWine.meatList, fullWine.sauceList, fullWine.spiceList].every(Array.isArray)) {
          this.ingredientGroups = getWineIngredientGroups(fullWine);
        } else { this.ingredientsUnavailable = true; }
        this.ingredientsLoading = false;
      },
      error: () => { this.ingredientsLoading = false; this.ingredientsUnavailable = true; }
    });
  }
}
