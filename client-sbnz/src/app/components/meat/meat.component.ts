import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Meat } from '../../model/meat';
import { MeatService } from '../../services/meat.service';
import { AddMeatComponent } from '../add-meat/add-meat.component';
import { MeatDetailsComponent } from '../meat-details/meat-details.component';
import { DeleteEntityComponent } from '../delete-entity/delete-entity.component';

@Component({ selector: 'app-meat', templateUrl: './meat.component.html', styleUrls: ['./meat.component.css'] })
export class MeatComponent implements OnInit {
  listOfMeat!: Meat[];
  deleteError = '';

  constructor(private meatService: MeatService, private dialog: MatDialog) {}
  ngOnInit(): void { this.refresh(); }

  private refresh(): void { this.meatService.getAllMeat().subscribe(data => { this.listOfMeat = data; }); }

  addMeat(): void {
    this.dialog.open(AddMeatComponent, {
      width: '500px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel'
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  meatDetails(item: Meat): void {
    this.dialog.open(MeatDetailsComponent, {
      width: '500px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel', data: { meat: item }
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  deletePopup(id: any, name: string): void {
    this.deleteError = '';
    this.dialog.open(DeleteEntityComponent, {
      width: '460px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel',
      data: { title: 'Brisanje mesa', name: name || 'meso' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) { return; }
      this.meatService.deleteMeat(id).subscribe({
        next: () => this.refresh(),
        error: () => { this.deleteError = 'Brisanje nije uspelo. Proverite veze sa drugim podacima i pokušajte ponovo.'; }
      });
    });
  }
}

