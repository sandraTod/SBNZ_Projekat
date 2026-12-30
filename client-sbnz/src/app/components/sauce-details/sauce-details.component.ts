import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Sauce } from '../../model/sauce';
import { SauceService } from '../../services/sauce.service';
import { EntityFormState } from '../entity-form-state';

@Component({ selector: 'app-sauce-details', templateUrl: '../entity-form.html' })
export class SauceDetailsComponent extends EntityFormState {
  constructor(@Inject(MAT_DIALOG_DATA) data: { sauce: Sauce }, public ref: MatDialogRef<SauceDetailsComponent>, private service: SauceService) {
    super();
    this.title = 'Izmena sosa';
    this.isMeat = false;
    this.entity = { ...data.sauce };
  }
  save(): void {
    if (this.saving || (this.isMeat && !this.entity.intensity)) { return; }
    this.saving = true; this.errorText = '';
    this.service.updateSauce(this.entity).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje nije uspelo. Pokušajte ponovo.'; }
    });
  }
}

