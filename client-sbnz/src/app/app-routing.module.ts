import { FilterWinesComponent } from './components/filter-wines/filter-wines.component';
import { RecipesByWineComponent } from './components/recipes-by-wine/recipes-by-wine.component';
import { FindWineListComponent } from './components/find-wine-list/find-wine-list.component';
import { FindPerfectWineComponent } from './components/find-perfect-wine/find-perfect-wine.component';
import { UserComponent } from './components/user/user.component';
import { UserPageComponent } from './components/user-page/user-page.component';
import { MeatComponent } from './components/meat/meat.component';
import { SpiceComponent } from './components/spice/spice.component';
import { SauceComponent } from './components/sauce/sauce.component';
import { LoginComponent } from './components/login/login.component';
import { AdminPageComponent } from './components/admin-page/admin-page.component';
import { NgModule, Component } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WineComponent } from './components/wine/wine.component';
import { HomeComponent } from './components/home/home.component';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  {path: 'adminPage', component: AdminPageComponent, canActivate: [AuthGuard], data: {role: 'SYSTEM_ADMIN'}},
  {path: 'userPage', component: UserPageComponent, canActivate: [AuthGuard], data: {role: 'USER'}},
  {path: 'home', component: HomeComponent},
  {path: 'wines', component: WineComponent, canActivate: [AuthGuard], data: {role: 'SYSTEM_ADMIN'}},
  {path: 'meats', component: MeatComponent, canActivate: [AuthGuard], data: {role: 'SYSTEM_ADMIN'}},
  {path: 'sauces', component: SauceComponent, canActivate: [AuthGuard], data: {role: 'SYSTEM_ADMIN'}},
  {path: 'spices', component: SpiceComponent, canActivate: [AuthGuard], data: {role: 'SYSTEM_ADMIN'}},
  {path: 'users', component: UserComponent, canActivate: [AuthGuard], data: {role: 'SYSTEM_ADMIN'}},
  {path: 'login', component: LoginComponent},
  {path: 'perfectWine', component: FindPerfectWineComponent, canActivate: [AuthGuard], data: {role: 'USER'}},
  {path: 'wineRanking', component: FindWineListComponent, canActivate: [AuthGuard], data: {role: 'USER'}},
  {path: 'recipesByWine', component: RecipesByWineComponent, canActivate: [AuthGuard], data: {role: 'USER'}},
  {path: 'filter', component: FilterWinesComponent, canActivate: [AuthGuard], data: {role: 'USER'}},
  {path: '', redirectTo: '/home', pathMatch: 'full'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {onSameUrlNavigation: 'reload'})],
  exports: [RouterModule]
})


export class AppRoutingModule { }
