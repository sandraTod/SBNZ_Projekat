import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { AdminLabelPipe } from '../pipes/admin-label.pipe';
import { MeatService } from '../services/meat.service';
import { SauceService } from '../services/sauce.service';
import { SpiceService } from '../services/spice.service';
import { UserService } from '../services/user.service';
import { WineService } from '../services/wine.service';
import { MeatComponent } from './meat/meat.component';
import { SauceComponent } from './sauce/sauce.component';
import { SpiceComponent } from './spice/spice.component';
import { UserComponent } from './user/user.component';
import { WineComponent } from './wine/wine.component';

describe('Administratorske liste', () => {
  const wine = { id: 1, name: 'Merlot', year: 2021, wineColor: 'CRVENO', wineSugar: 'SUVO', wineBody: 'MEDIUM' };
  const meat = { id: 2, name: 'Piletina', nationalCuisine: 'ITALIJANSKA', intensity: 'LOW' };
  const sauce = { id: 3, name: 'Senf', nationalCuisine: 'FRANCUSKA' };
  const spice = { id: 4, name: 'Kumin', nationalCuisine: 'MEKSICKA' };
  const user = { id: 5, name: 'Ana', lastname: 'Anić', username: 'ana@example.com', role: 'SYSTEM_ADMIN' };
  const cases: { component: Type<any>; add: string; details: string; entity: any; text: string[] }[] = [
    { component: WineComponent, add: 'addWine', details: 'wineDetails', entity: wine, text: ['Vinska kolekcija', 'Crveno', 'Suvo', 'Srednje puno'] },
    { component: MeatComponent, add: 'addMeat', details: 'meatDetails', entity: meat, text: ['Piletina', 'Italijanska', 'Nizak'] },
    { component: SauceComponent, add: 'addSauce', details: 'sauceDetails', entity: sauce, text: ['Senf', 'Francuska'] },
    { component: SpiceComponent, add: 'addSpice', details: 'spiceDetails', entity: spice, text: ['Kumin', 'Meksička'] },
    { component: UserComponent, add: 'addUser', details: 'userDetails', entity: user, text: ['Ana', 'Anić', 'ana@example.com', 'Administrator'] }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminLabelPipe, WineComponent, MeatComponent, SauceComponent, SpiceComponent, UserComponent],
      providers: [
        { provide: MatDialog, useValue: {} },
        { provide: WineService, useValue: { getAllWine: () => of([wine]) } },
        { provide: MeatService, useValue: { getAllMeat: () => of([meat]) } },
        { provide: SauceService, useValue: { getAllSauces: () => of([sauce]) } },
        { provide: SpiceService, useValue: { getAllSpices: () => of([spice]) } },
        { provide: UserService, useValue: { getAllUsers: () => of([user]) } }
      ]
    }).compileComponents();
  });

  cases.forEach(item => {
    it('prikazuje podatke i povezuje akcije za ' + item.entity.name, () => {
      const fixture = TestBed.createComponent(item.component);
      const instance = fixture.componentInstance;
      const add = spyOn(instance, item.add);
      const details = spyOn(instance, item.details);
      const remove = spyOn(instance, 'deletePopup');
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;
      item.text.forEach(value => expect(element.textContent).toContain(value));
      expect(element.querySelector('.admin-list__count')?.textContent?.trim()).toBe('1');
      (element.querySelector('.admin-page__add') as HTMLButtonElement).click();
      const actions = element.querySelectorAll<HTMLButtonElement>('.admin-action');
      expect(actions.length).toBe(2);
      expect(actions[0].getAttribute('aria-label')).toContain('Detalji:');
      expect(actions[1].getAttribute('aria-label')).toContain('Obriši:');
      actions[0].click(); actions[1].click();
      expect(add).toHaveBeenCalled();
      expect(details).toHaveBeenCalledWith(item.entity);
      const label = item.component === UserComponent ? item.entity.name + ' ' + item.entity.lastname : item.entity.name;
      expect(remove).toHaveBeenCalledWith(item.entity.id, label);
    });
  });

  it('prikazuje nedostajuće i nepoznate enum vrednosti bez izmišljanja podataka', () => {
    const labels = new AdminLabelPipe();
    expect(labels.transform(null)).toBe('—');
    expect(labels.transform('NEPOZNATO')).toBe('NEPOZNATO');
    expect(labels.transform('MEDIUM', 'intensity')).toBe('Srednji');
  });
});
