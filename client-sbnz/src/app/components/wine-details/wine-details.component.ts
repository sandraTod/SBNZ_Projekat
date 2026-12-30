import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Wine } from '../../model/wine';
import { MeatService } from '../../services/meat.service';
import { SauceService } from '../../services/sauce.service';
import { SpiceService } from '../../services/spice.service';
import { WineService } from '../../services/wine.service';
import { WineFormState } from '../wine-form-state';

@Component({ selector: 'app-wine-details', templateUrl: '../wine-form.html' })
export class WineDetailsComponent extends WineFormState implements OnInit {
  constructor(@Inject(MAT_DIALOG_DATA) private data: { wine: Wine }, public ref: MatDialogRef<WineDetailsComponent>,
              private wineService: WineService, meat: MeatService, sauce: SauceService, spice: SpiceService) {
    super(meat, sauce, spice);
    this.isEdit = true;
    this.wine = { ...data.wine, meatList: [...(data.wine.meatList ?? [])], sauceList: [...(data.wine.sauceList ?? [])], spiceList: [...(data.wine.spiceList ?? [])] };
  }
  ngOnInit(): void { this.loadIngredients(); }
  save(): void {
    if (this.saving || !this.wine.wineBody) { return; }
    this.saving = true; this.errorText = '';
    this.wineService.updateWine(this.wine).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje vina nije uspelo. Pokušajte ponovo.'; }
    });
  }
}
