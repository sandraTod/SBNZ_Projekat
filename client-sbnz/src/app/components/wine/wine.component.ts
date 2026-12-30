import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Wine } from '../../model/wine';
import { WineService } from '../../services/wine.service';
import { AddWineComponent } from '../add-wine/add-wine.component';
import { WineDetailsComponent } from '../wine-details/wine-details.component';
import { DeleteEntityComponent } from '../delete-entity/delete-entity.component';

@Component({ selector: 'app-wine', templateUrl: './wine.component.html', styleUrls: ['./wine.component.css'] })
export class WineComponent implements OnInit {
  listOfWines!: Wine[];
  deleteError = '';

  constructor(private wineService: WineService, private dialog: MatDialog) {}
  ngOnInit(): void { this.refresh(); }

  private refresh(): void { this.wineService.getAllWine().subscribe(data => { this.listOfWines = data; }); }

  addWine(): void {
    this.dialog.open(AddWineComponent, {
      width: '800px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel'
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  wineDetails(item: Wine): void {
    this.dialog.open(WineDetailsComponent, {
      width: '800px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel', data: { wine: item }
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  deletePopup(id: any, name: string): void {
    this.deleteError = '';
    this.dialog.open(DeleteEntityComponent, {
      width: '460px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel',
      data: { title: 'Brisanje vina', name: name || 'vino' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) { return; }
      this.wineService.deleteWine(id).subscribe({
        next: () => this.refresh(),
        error: () => { this.deleteError = 'Brisanje nije uspelo. Proverite veze sa drugim podacima i pokušajte ponovo.'; }
      });
    });
  }
}

