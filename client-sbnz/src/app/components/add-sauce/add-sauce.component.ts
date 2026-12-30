import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { SauceService } from '../../services/sauce.service';
import { EntityFormState } from '../entity-form-state';

@Component({ selector: 'app-add-sauce', templateUrl: '../entity-form.html' })
export class AddSauceComponent extends EntityFormState {
  constructor(public ref: MatDialogRef<AddSauceComponent>, private service: SauceService) {
    super();
    this.title = 'Dodavanje sosa';
    this.isMeat = false;
    this.entity = { name: '', nationalCuisine: 'ITALIJANSKA' };
  }
  save(): void {
    if (this.saving || (this.isMeat && !this.entity.intensity)) { return; }
    this.saving = true; this.errorText = '';
    this.service.addSauce(this.entity).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje nije uspelo. Pokušajte ponovo.'; }
    });
  }
}

