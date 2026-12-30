import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Sauce } from '../../model/sauce';
import { SauceService } from '../../services/sauce.service';
import { AddSauceComponent } from '../add-sauce/add-sauce.component';
import { SauceDetailsComponent } from '../sauce-details/sauce-details.component';
import { DeleteEntityComponent } from '../delete-entity/delete-entity.component';

@Component({ selector: 'app-sauce', templateUrl: './sauce.component.html', styleUrls: ['./sauce.component.css'] })
export class SauceComponent implements OnInit {
  listOfSauces!: Sauce[];
  deleteError = '';

  constructor(private sauceService: SauceService, private dialog: MatDialog) {}
  ngOnInit(): void { this.refresh(); }

  private refresh(): void { this.sauceService.getAllSauces().subscribe(data => { this.listOfSauces = data; }); }

  addSauce(): void {
    this.dialog.open(AddSauceComponent, {
      width: '500px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel'
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  sauceDetails(item: Sauce): void {
    this.dialog.open(SauceDetailsComponent, {
      width: '500px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel', data: { sauce: item }
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  deletePopup(id: any, name: string): void {
    this.deleteError = '';
    this.dialog.open(DeleteEntityComponent, {
      width: '460px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel',
      data: { title: 'Brisanje sosa', name: name || 'sos' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) { return; }
      this.sauceService.deleteSauce(id).subscribe({
        next: () => this.refresh(),
        error: () => { this.deleteError = 'Brisanje nije uspelo. Proverite veze sa drugim podacima i pokušajte ponovo.'; }
      });
    });
  }
}

