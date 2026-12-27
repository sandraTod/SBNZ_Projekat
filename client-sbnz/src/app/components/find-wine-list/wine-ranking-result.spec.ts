import { of } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { UserService } from '../../services/user.service';
import { Wine } from '../../model/wine';
import { getWineIngredientGroups } from '../../model/wine-display';
import { FindWineListComponent } from './find-wine-list.component';

describe('Prikaz rangiranja vina', () => {
  const wine = (name: string, score: number): Wine => ({
    name, score, year: 2021, wineColor: 'BELO', wineSugar: 'SUVO',
    meatList: [], sauceList: [], spiceList: []
  });

  it('čuva redosled, izdvaja maksimalni score i zadržava postojeću formulu zvezdica', () => {
    const wines = [wine('Merlot', 40), wine('Chardonnay', 60), wine('Muscat', 60)];
    const service = { wineRanking: () => of(wines) } as unknown as UserService;
    const component = new FindWineListComponent(service, {} as MatDialog);
    component.ngOnInit();
    component.sendToBackend();
    expect(component.wineList).toEqual(wines);
    expect(component.maxScore).toBe(60);
    expect(component.getStars(40)).toBe(2);
    expect(component.getStars(60)).toBe(3);
    component.resetAnswers();
    expect(component.wineList).toBeNull();
    expect(component.currentQuestion.id).toBe('Q1');
  });

  it('prilagođava nazive pre uklanjanja duplikata', () => {
    const value = wine('Merlot', 20);
    value.sauceList = [{ name: 'Tomato Paradajz' }, { name: 'Paradajz' }, { name: 'Pecurke' }];
    expect(getWineIngredientGroups(value)).toEqual([
      { title: 'Sosovi', icon: 'sauce', names: ['Paradajz', 'Pečurke'] }
    ]);
  });

  it('obrađuje praznu listu i koristi prvu rečenicu opisa', () => {
    const service = { wineRanking: () => of([]) } as unknown as UserService;
    const component = new FindWineListComponent(service, {} as MatDialog);
    component.ngOnInit();
    component.sendToBackend();
    expect(component.wineList).toEqual([]);
    expect(component.maxScore).toBeNull();
    expect(component.firstSentence('Prva rečenica. Druga rečenica.')).toBe('Prva rečenica.');
  });
});
