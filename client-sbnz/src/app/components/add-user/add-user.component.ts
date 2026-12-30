import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { User } from 'src/app/model/user';
import { UserService } from 'src/app/services/user.service';
import { UserComponent } from '../user/user.component';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css']
})
export class AddUserComponent implements OnInit {

  newUser: User = {
    username: '',
    password: '',
    name: '',
    lastname: '',
    address: '',
    city: '',
    state: '',
    phoneNum: '',
    role: "USER"

  }
  isSame: boolean = false;
  repeatPass = "";
  saving = false;
  errorText = '';

  constructor(@Inject(MAT_DIALOG_DATA) private data: any,  public ref: MatDialogRef<UserComponent>,
              private userService: UserService) { }

  ngOnInit(): void {
  }

  comparePass(){

    if(this.newUser.password == this.repeatPass){
      this.isSame = true;
    }

    else{
      this.isSame = false;
    }

  }

  addUser(){
    
    if (this.saving || !this.isSame) { return; }
    this.saving = true; this.errorText = '';
    this.userService.addUser(this.newUser).subscribe({ next: () => this.ref.close(true), error: () => { this.saving = false; this.errorText = 'Čuvanje korisnika nije uspelo. Pokušajte ponovo.'; } });
  }

}
