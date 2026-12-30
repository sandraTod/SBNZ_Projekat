import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { MeatService } from '../../services/meat.service';
import { EntityFormState } from '../entity-form-state';

@Component({ selector: 'app-add-meat', templateUrl: '../entity-form.html' })
export class AddMeatComponent extends EntityFormState {
  constructor(public ref: MatDialogRef<AddMeatComponent>, private service: MeatService) {
    super();
    this.title = 'Dodavanje mesa';
    this.isMeat = true;
    this.entity = { name: '', nationalCuisine: 'ITALIJANSKA', intensity: null };
  }
  save(): void {
    if (this.saving || (this.isMeat && !this.entity.intensity)) { return; }
    this.saving = true; this.errorText = '';
    this.service.addMeat(this.entity).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje nije uspelo. Pokušajte ponovo.'; }
    });
  }
}

