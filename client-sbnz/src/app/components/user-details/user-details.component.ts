import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { User } from 'src/app/model/user';
import { UserService } from 'src/app/services/user.service';
import { UserComponent } from '../user/user.component';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.css']
})
export class UserDetailsComponent implements OnInit {

  user!: User;
  isSame: boolean = false;
  newPass = "";
  repeatPass = "";
  saving = false;
  errorText = '';

  constructor(@Inject(MAT_DIALOG_DATA) private data: any,  public ref: MatDialogRef<UserComponent>,
              private userService: UserService) { }

  ngOnInit(): void {

    this.user = { ...this.data.user, password: '' };

  }

  comparePass(){

    this.isSame = this.newPass === this.repeatPass;
    this.user.password = this.isSame ? this.newPass : '';
  }

  updateUser(){
    if (this.saving || ((this.newPass || this.repeatPass) && !this.isSame)) { return; }
    this.saving = true; this.errorText = '';
    this.userService.updateUser(this.user).subscribe({ next: () => this.ref.close(true), error: () => { this.saving = false; this.errorText = 'Čuvanje korisnika nije uspelo. Pokušajte ponovo.'; } });
  }

}
