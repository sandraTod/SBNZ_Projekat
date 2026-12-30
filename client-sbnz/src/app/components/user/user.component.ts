import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { User } from '../../model/user';
import { UserService } from '../../services/user.service';
import { AddUserComponent } from '../add-user/add-user.component';
import { UserDetailsComponent } from '../user-details/user-details.component';
import { DeleteEntityComponent } from '../delete-entity/delete-entity.component';

@Component({ selector: 'app-user', templateUrl: './user.component.html', styleUrls: ['./user.component.css'] })
export class UserComponent implements OnInit {
  listOfUsers!: User[];
  deleteError = '';

  constructor(private userService: UserService, private dialog: MatDialog) {}
  ngOnInit(): void { this.refresh(); }

  private refresh(): void { this.userService.getAllUsers().subscribe(data => { this.listOfUsers = data; }); }

  addUser(): void {
    this.dialog.open(AddUserComponent, {
      width: '720px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel'
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  userDetails(item: User): void {
    this.dialog.open(UserDetailsComponent, {
      width: '720px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel', data: { user: item }
    }).afterClosed().subscribe(saved => { if (saved) { this.refresh(); } });
  }

  deletePopup(id: any, name: string): void {
    this.deleteError = '';
    this.dialog.open(DeleteEntityComponent, {
      width: '460px', maxWidth: '94vw', maxHeight: '90vh', panelClass: 'admin-dialog-panel',
      data: { title: 'Brisanje korisnika', name: name || 'korisnika' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) { return; }
      this.userService.deleteUser(id).subscribe({
        next: () => this.refresh(),
        error: () => { this.deleteError = 'Brisanje nije uspelo. Proverite veze sa drugim podacima i pokušajte ponovo.'; }
      });
    });
  }
}

