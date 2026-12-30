import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Meat } from '../../model/meat';
import { MeatService } from '../../services/meat.service';
import { EntityFormState } from '../entity-form-state';

@Component({ selector: 'app-meat-details', templateUrl: '../entity-form.html' })
export class MeatDetailsComponent extends EntityFormState {
  constructor(@Inject(MAT_DIALOG_DATA) data: { meat: Meat }, public ref: MatDialogRef<MeatDetailsComponent>, private service: MeatService) {
    super();
    this.title = 'Izmena mesa';
    this.isMeat = true;
    this.entity = { ...data.meat };
  }
  save(): void {
    if (this.saving || (this.isMeat && !this.entity.intensity)) { return; }
    this.saving = true; this.errorText = '';
    this.service.updateMeat(this.entity).subscribe({
      next: () => this.ref.close(true),
      error: () => { this.saving = false; this.errorText = 'Čuvanje nije uspelo. Pokušajte ponovo.'; }
    });
  }
}

