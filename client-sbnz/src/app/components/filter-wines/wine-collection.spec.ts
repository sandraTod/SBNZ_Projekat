import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { Wine } from '../../model/wine';
import { UserService } from '../../services/user.service';
import { WinePresentationModalComponent } from '../wine-presentation-modal/wine-presentation-modal.component';
import { FilterWinesComponent } from './filter-wines.component';

describe('Kolekcija vina', () => {
  const wine = (name: string): Wine => ({
    name, year: 2021, wineColor: 'BELO', wineSugar: 'SLATKO',
    meatList: [], sauceList: [], spiceList: []
  });
  let service: jasmine.SpyObj<UserService>;
  let dialog: jasmine.SpyObj<MatDialog>;
  let component: FilterWinesComponent;

  beforeEach(() => {
    service = jasmine.createSpyObj<UserService>('UserService', ['filterWines']);
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    service.filterWines.and.returnValue(of([wine('Riesling'), wine('Muscat')]));
    component = new FilterWinesComponent(service, new FormBuilder(), dialog);
    component.ngOnInit();
  });

  it('učitava celu kolekciju i poništava filtere preko postojećeg API-ja', () => {
    expect(component.wineList.length).toBe(2);
    expect(service.filterWines.calls.first().args[0] as any).toEqual({ year: null, wineSugar: null, wineColor: null });
    component.filterForm.setValue({ year: 2021, wineSugar: 'SLATKO', wineColor: 'BELO' });
    component.filterWines();
    expect(service.filterWines).toHaveBeenCalledWith({ year: 2021, wineSugar: 'SLATKO', wineColor: 'BELO' });
    component.resetFilters();
    expect(component.filterForm.value).toEqual({ year: null, wineSugar: null, wineColor: null });
    expect(service.filterWines.calls.mostRecent().args[0] as any).toEqual({ year: null, wineSugar: null, wineColor: null });
  });

  it('prikazuje Riesling kao desert i čuva standardni modal za Muscat', () => {
    const riesling = wine('Riesling');
    component.moreDetails(riesling);
    expect(dialog.open.calls.mostRecent().args[0]).toBe(WinePresentationModalComponent);
    expect((dialog.open.calls.mostRecent().args[1]?.data as Wine).isDessert).toBeTrue();
    expect(riesling.isDessert).toBeUndefined();
    component.moreDetails(wine('Muscat'));
    expect((dialog.open.calls.mostRecent().args[1]?.data as Wine).isDessert).toBeFalse();
    component.moreDetails({ ...wine('Muscat'), isDessert: true });
    expect((dialog.open.calls.mostRecent().args[1]?.data as Wine).isDessert).toBeTrue();
  });

  it('ne dozvoljava da zastareli odgovor zameni novije rezultate', () => {
    const earlier = new Subject<Wine[]>();
    const later = new Subject<Wine[]>();
    service.filterWines.and.returnValues(earlier, later);
    component.filterWines();
    component.resetFilters();
    later.next([wine('Muscat')]);
    earlier.next([wine('Riesling')]);
    expect(component.wineList.map(item => item.name)).toEqual(['Muscat']);
  });

  it('uzima jedinstvene godine iz cele kolekcije i zadržava ih posle filtriranja', () => {
    service.filterWines.and.returnValue(of([
      { ...wine('Merlot'), year: 2019 }, { ...wine('Muscat'), year: 2022 },
      { ...wine('Riesling'), year: 2021 }, { ...wine('Chardonnay'), year: 2022 }
    ]));
    component.resetFilters();
    expect(component.wineYears).toEqual([2022, 2021, 2019]);
    component.filterForm.patchValue({ year: 2021 });
    service.filterWines.and.returnValue(of([wine('Riesling')]));
    component.filterWines();
    expect(service.filterWines.calls.mostRecent().args[0].year).toBe(2021);
    expect(component.wineYears).toEqual([2022, 2021, 2019]);
  });

  it('preuzima godine iz sporijeg nefiltriranog odgovora bez zamene filtriranih rezultata', () => {
    const full = new Subject<Wine[]>();
    const filtered = new Subject<Wine[]>();
    service.filterWines.and.returnValues(full, filtered);
    component.resetFilters();
    component.filterForm.patchValue({ wineColor: 'BELO' });
    component.filterWines();
    filtered.next([wine('Riesling')]);
    full.next([{ ...wine('Muscat'), year: 2018 }, wine('Riesling')]);
    expect(component.wineList.map(item => item.name)).toEqual(['Riesling']);
    expect(component.wineYears).toEqual([2021, 2018]);
  });
});
