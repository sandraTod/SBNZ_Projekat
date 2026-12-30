import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Spice } from '../../model/spice';
import { SpiceService } from '../../services/spice.service';
import { EntityFormState } from '../entity-form-state';

@Component({ selector: 'app-spice-details', templateUrl: '../entity-form.html' })
export class SpiceDetailsComponent extends EntityFormState {
  constructor(@Inject(MAT_DIALOG_DATA) data: { spice: Spice }, public ref: MatDialogRef<SpiceDetailsComponent>, private service: SpiceService) {
    super();
    this.title = 'Izmena začina';
    this.isMeat = false;
    this.entity = { ...data.spice };
  }
  save(): void {
    if (this.saving || (this.isMeat && !this.entity.intensity)) { return; }
    this.saving = true; this.errorText = '';
    this.service.updateSpice(this.entity).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje nije uspelo. Pokušajte ponovo.'; }
    });
  }
}

