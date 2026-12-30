import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Spice } from '../../model/spice';
import { SpiceService } from '../../services/spice.service';
import { AddSpiceComponent } from '../add-spice/add-spice.component';
import { SpiceDetailsComponent } from '../spice-details/spice-details.component';
import { DeleteEntityComponent } from '../delete-entity/delete-entity.component';

@Component({ selector: 'app-spice', templateUrl: './spice.component.html', styleUrls: ['./spice.component.css'] })
export class SpiceComponent implements OnInit {
  listOfSpices!: Spice[];
  deleteError = '';

  constructor(private spiceService: SpiceService, private dialog: MatDialog) {}
  ngOnInit(): void { this.refresh(); }

  private refresh(): void { this.spiceService.getAllSpices().subscribe(data => { this.listOfSpices = data; }); }

  addSpice(): void {
    this.dialog.open(AddSpiceComponent, {
      width: '500px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel'
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  spiceDetails(item: Spice): void {
    this.dialog.open(SpiceDetailsComponent, {
      width: '500px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel', data: { spice: item }
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  deletePopup(id: any, name: string): void {
    this.deleteError = '';
    this.dialog.open(DeleteEntityComponent, {
      width: '460px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel',
      data: { title: 'Brisanje začina', name: name || 'začin' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) { return; }
      this.spiceService.deleteSpice(id).subscribe({
        next: () => this.refresh(),
        error: () => { this.deleteError = 'Brisanje nije uspelo. Proverite veze sa drugim podacima i pokušajte ponovo.'; }
      });
    });
  }
}

