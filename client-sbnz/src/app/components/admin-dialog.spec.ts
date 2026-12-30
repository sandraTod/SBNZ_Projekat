import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of, Subject, throwError } from 'rxjs';
import { Wine } from '../model/wine';
import { MeatService } from '../services/meat.service';
import { SauceService } from '../services/sauce.service';
import { SpiceService } from '../services/spice.service';
import { WineService } from '../services/wine.service';
import { UserService } from '../services/user.service';
import { AddMeatComponent } from './add-meat/add-meat.component';
import { AddUserComponent } from './add-user/add-user.component';
import { AddWineComponent } from './add-wine/add-wine.component';
import { MeatComponent } from './meat/meat.component';
import { WineDetailsComponent } from './wine-details/wine-details.component';

describe('Administratorski modali', () => {
  const meat = { id: 1, name: 'Piletina', nationalCuisine: 'ITALIJANSKA', intensity: 'LOW' as const };
  const sauce = { id: 2, name: 'Senf', nationalCuisine: 'FRANCUSKA' };
  const spice = { id: 3, name: 'Biber', nationalCuisine: 'FRANCUSKA' };
  const wine: Wine = { id: 9, name: 'Vino', year: 2021, wineColor: 'BELO', wineSugar: 'SUVO', wineBody: 'LIGHT', meatList: [meat], sauceList: [], spiceList: [] };
  let wineService: jasmine.SpyObj<WineService>;
  let meatService: jasmine.SpyObj<MeatService>;
  let sauceService: jasmine.SpyObj<SauceService>;
  let spiceService: jasmine.SpyObj<SpiceService>;
  let ref: jasmine.SpyObj<MatDialogRef<any>>;

  beforeEach(() => {
    wineService = jasmine.createSpyObj('WineService', ['addWine', 'updateWine']);
    meatService = jasmine.createSpyObj('MeatService', ['getAllMeat', 'addMeat']);
    sauceService = jasmine.createSpyObj('SauceService', ['getAllSauces']);
    spiceService = jasmine.createSpyObj('SpiceService', ['getAllSpices']);
    ref = jasmine.createSpyObj('MatDialogRef', ['close']);
    meatService.getAllMeat.and.returnValue(of([meat]));
    sauceService.getAllSauces.and.returnValue(of([sauce]));
    spiceService.getAllSpices.and.returnValue(of([spice]));
  });

  it('izoluje izmenu vina i bez duplikata vraća i dodaje sastojke', () => {
    const component = new WineDetailsComponent({ wine }, ref, wineService, meatService, sauceService, spiceService);
    component.ngOnInit();
    expect(component.wine.wineBody).toBe('LIGHT');
    expect(component.notAddedMeats).toEqual([]);
    component.removeMeat(0);
    expect(wine.meatList).toEqual([meat]);
    component.addMeat(); component.addMeat();
    expect(component.wine.meatList).toEqual([meat]);
    expect(component.notAddedMeats).toEqual([]);
    component.addSauce(); component.removeSauce(0);
    expect(component.notAddedSauces).toEqual([sauce]);
  });

  it('zahteva punoću i zatvara modal tek nakon uspešnog čuvanja', () => {
    const pending = new Subject<any>();
    wineService.addWine.and.returnValue(pending);
    const component = new AddWineComponent(ref, wineService, meatService, sauceService, spiceService);
    component.ngOnInit(); component.save();
    expect(wineService.addWine).not.toHaveBeenCalled();
    component.wine.wineBody = 'FULL'; component.save();
    expect(wineService.addWine.calls.mostRecent().args[0].wineBody).toBe('FULL');
    expect(ref.close).not.toHaveBeenCalled();
    pending.next(null);
    expect(ref.close).toHaveBeenCalledWith(true);
  });

  it('ne zatvara modal kada čuvanje ne uspe i čuva intenzitet mesa', () => {
    meatService.addMeat.and.returnValue(throwError(() => new Error('Greška')));
    const component = new AddMeatComponent(ref, meatService);
    component.entity.name = 'Piletina'; component.entity.intensity = 'HIGH'; component.save();
    expect(meatService.addMeat.calls.mostRecent().args[0].intensity).toBe('HIGH');
    expect(ref.close).not.toHaveBeenCalled();
    expect(component.errorText).toContain('nije uspelo');
  });

  it('ne uklanja zapis iz tabele kada brisanje ne uspe', () => {
    const service = jasmine.createSpyObj<MeatService>('MeatService', ['getAllMeat', 'deleteMeat']);
    service.getAllMeat.and.returnValue(of([meat]));
    service.deleteMeat.and.returnValue(throwError(() => new Error('Veza')));
    const dialog = { open: () => ({ afterClosed: () => of(true) }) } as unknown as MatDialog;
    const component = new MeatComponent(service, dialog);
    component.ngOnInit(); component.deletePopup(1, 'Piletina');
    expect(component.listOfMeat).toEqual([meat]);
    expect(component.deleteError).toContain('Brisanje nije uspelo');
  });

  it('proverava potvrdu lozinke i kada se naknadno izmeni prvo polje', async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule], declarations: [AddUserComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: MatDialogRef, useValue: ref },
        { provide: UserService, useValue: {} }
      ]
    }).compileComponents();
    const fixture = TestBed.createComponent(AddUserComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const fields = fixture.nativeElement.querySelectorAll('input[type=password]') as NodeListOf<HTMLInputElement>;
    fields[0].value = 'lozinka'; fields[0].dispatchEvent(new Event('input'));
    fields[1].value = 'lozinka'; fields[1].dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.isSame).toBeTrue();
    fields[0].value = 'druga'; fields[0].dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.isSame).toBeFalse();
  });
});
