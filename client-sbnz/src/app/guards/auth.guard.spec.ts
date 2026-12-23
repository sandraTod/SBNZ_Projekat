import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { LoggedUtils } from '../utils/loggedUtils';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let router: jasmine.SpyObj<Router>;
  let route: ActivatedRouteSnapshot;
  let state: RouterStateSnapshot;

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['createUrlTree']);
    guard = new AuthGuard(router);
    route = { data: { role: 'USER' } } as unknown as ActivatedRouteSnapshot;
    state = { url: '/recipesByWine' } as RouterStateSnapshot;
  });

  it('sends guests to login with their intended destination', () => {
    spyOn(LoggedUtils, 'getRole').and.returnValue(undefined);
    guard.canActivate(route, state);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/recipesByWine' } });
  });

  it('allows the required role', () => {
    spyOn(LoggedUtils, 'getRole').and.returnValue('USER');
    expect(guard.canActivate(route, state)).toBeTrue();
  });

  it('keeps users out of administrator routes', () => {
    spyOn(LoggedUtils, 'getRole').and.returnValue('USER');
    route = { data: { role: 'SYSTEM_ADMIN' } } as unknown as ActivatedRouteSnapshot;
    guard.canActivate(route, state);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/home']);
  });

  it('keeps administrators out of user-only routes', () => {
    spyOn(LoggedUtils, 'getRole').and.returnValue('SYSTEM_ADMIN');
    guard.canActivate(route, state);
    expect(router.createUrlTree).toHaveBeenCalledWith(['/adminPage']);
  });
});
