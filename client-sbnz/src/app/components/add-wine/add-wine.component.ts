import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MeatService } from '../../services/meat.service';
import { SauceService } from '../../services/sauce.service';
import { SpiceService } from '../../services/spice.service';
import { WineService } from '../../services/wine.service';
import { WineFormState } from '../wine-form-state';

@Component({ selector: 'app-add-wine', templateUrl: '../wine-form.html' })
export class AddWineComponent extends WineFormState implements OnInit {
  constructor(public ref: MatDialogRef<AddWineComponent>, private wineService: WineService,
              meat: MeatService, sauce: SauceService, spice: SpiceService) {
    super(meat, sauce, spice);
    this.wine = { name: '', year: 2024, wineColor: 'BELO', wineSugar: 'SUVO', wineBody: null, meatList: [], sauceList: [], spiceList: [] };
  }
  ngOnInit(): void { this.loadIngredients(); }
  save(): void {
    if (this.saving || !this.wine.wineBody) { return; }
    this.saving = true; this.errorText = '';
    this.wineService.addWine(this.wine).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje vina nije uspelo. Pokušajte ponovo.'; }
    });
  }
}
