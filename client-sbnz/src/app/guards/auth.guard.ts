import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { LoggedUtils } from '../utils/loggedUtils';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    const role = LoggedUtils.getRole();
    if (!role) {
      return this.router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
    }
    if (role !== route.data['role']) {
      return this.router.createUrlTree([role === 'SYSTEM_ADMIN' ? '/adminPage' : '/home']);
    }
    return true;
  }
}
