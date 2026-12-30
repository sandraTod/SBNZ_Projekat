import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LoggedUtils } from './utils/loggedUtils';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'client-sbnz';


  constructor(private router : Router){}

  isLoggedIn(){
    return !!LoggedUtils.getRole();
  }

  getRole(){
    return LoggedUtils.getRole();
  }

  isLoginPage(): boolean {
    return this.router.url.split('?')[0] === '/login';
  }

  isAdminWinePage(): boolean {
    return ['/adminPage', '/wines'].includes(this.router.url.split('?')[0]);
  }

  logout(){

    localStorage.removeItem("loggedUser");
    this.router.navigate(['/home']);
  }

  reloadRoute(route: string) {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([route]);
    });
  }



}
