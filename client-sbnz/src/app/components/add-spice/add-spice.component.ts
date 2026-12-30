import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { SpiceService } from '../../services/spice.service';
import { EntityFormState } from '../entity-form-state';

@Component({ selector: 'app-add-spice', templateUrl: '../entity-form.html' })
export class AddSpiceComponent extends EntityFormState {
  constructor(public ref: MatDialogRef<AddSpiceComponent>, private service: SpiceService) {
    super();
    this.title = 'Dodavanje začina';
    this.isMeat = false;
    this.entity = { name: '', nationalCuisine: 'ITALIJANSKA' };
  }
  save(): void {
    if (this.saving || (this.isMeat && !this.entity.intensity)) { return; }
    this.saving = true; this.errorText = '';
    this.service.addSpice(this.entity).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje nije uspelo. Pokušajte ponovo.'; }
    });
  }
}

