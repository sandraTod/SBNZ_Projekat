import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { Recipe } from '../../model/recipe';
import { getRecipeOriginalName, getRecipePresentation, getRecipeStars } from '../../model/recipe-presentation';
import { Wine } from '../../model/wine';
import { UserService } from '../../services/user.service';
import { RecipeModalComponent } from '../recipe-modal/recipe-modal.component';
import { RecipesByWineComponent } from './recipes-by-wine.component';

describe('Preporuka jela uz vino', () => {
  const wine = (name: string, wineBody: Wine['wineBody'] = 'MEDIUM'): Wine => ({
    name, wineBody, year: 2021, wineColor: 'BELO', wineSugar: 'SUVO', meatList: [], sauceList: [], spiceList: []
  });
  const recipe = (name: string, totalScore: number): Recipe => ({
    name, totalScore, score: 70, intensityAdjustment: 15, dishIntensity: 'MEDIUM',
    description: 'Opis', meat: null, sauce: null, spices: []
  });
  let service: jasmine.SpyObj<UserService>;
  let dialog: jasmine.SpyObj<MatDialog>;

  beforeEach(() => {
    service = jasmine.createSpyObj<UserService>('UserService', ['filterWines', 'findReciperByWine']);
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    service.filterWines.and.returnValue(of([wine('Riesling'), wine('Muscat'), wine('Chardonnay')]));
    service.findReciperByWine.and.returnValue(of([]));
  });

  function component(queryWine?: string): RecipesByWineComponent {
    const route = { snapshot: { queryParamMap: convertToParamMap(queryWine ? { wine: queryWine } : {}) } } as ActivatedRoute;
    const result = new RecipesByWineComponent(service, dialog, route);
    result.ngOnInit();
    return result;
  }

  it('učitava vina bez Rieslinga, zadržava Muscat i ne pretražuje bez izbora', () => {
    const result = component();
    expect(result.wines.map(item => item.name)).toEqual(['Muscat', 'Chardonnay']);
    expect(result.wineName).toBe('');
    expect(service.findReciperByWine).not.toHaveBeenCalled();
  });

  it('automatski bira prosleđeno vino i čuva redosled i izjednačeni maksimum', () => {
    const recipes = [recipe('Goat Curry', 60), recipe('Tandoori Chicken', 85), recipe('Keema Matar – Minced Lamb with Peas', 85)];
    service.findReciperByWine.and.returnValue(of(recipes));
    const result = component('chardonnay');
    expect(service.findReciperByWine).toHaveBeenCalledWith('Chardonnay');
    expect(result.recipes).toEqual(recipes);
    expect(result.maxScore).toBe(85);
    expect(result.recipes.filter(item => item.totalScore === result.maxScore).length).toBe(2);
    expect(result.selectedWine?.name).toBe('Chardonnay');
  });

  it('pokreće preporuku za prosleđeno vino i ako učitavanje liste vina ne uspe', () => {
    service.filterWines.and.returnValue(throwError(() => new Error('Nedostupno')));
    const result = component('Muscat');
    expect(result.wineLoadError).toBeTrue();
    expect(result.wineName).toBe('Muscat');
    expect(service.findReciperByWine).toHaveBeenCalledWith('Muscat');
    expect(result.searched).toBeTrue();
  });

  it('zanemaruje odgovor za vino čiji je izbor u međuvremenu promenjen', () => {
    const pending = new Subject<Recipe[]>();
    service.findReciperByWine.and.returnValue(pending);
    const result = component('Muscat');
    result.wineName = 'Chardonnay';
    result.onWineChange();
    pending.next([recipe('Goat Curry', 85)]);
    expect(result.recipes).toEqual([]);
    expect(result.searched).toBeFalse();
  });

  it('izdvaja originalni naziv i koristi postojeću formulu zvezdica', () => {
    expect(getRecipeOriginalName('Veau à la moutarde – Veal in Mustard Sauce')).toBe('Veau à la moutarde');
    expect(getRecipePresentation('Veau à la moutarde – Veal in Mustard Sauce')?.image).toBe('assets/veau-a-la-moutarde.png');
    expect(getRecipeStars(85)).toBe(4);
    expect(getRecipeStars(1)).toBe(1);
    expect(getRecipeStars(115)).toBe(5);
    expect(getRecipeStars(null)).toBe(0);
  });

  it('čuva svih pet usmerenih obrazloženja i bezbedno obrađuje nedostajuće vrednosti', () => {
    const input = recipe('Goat Curry', 85);
    const modal = new RecipeModalComponent({ recipe: input, wine: wine('Chardonnay'), recommendation: true }, {} as MatDialogRef<RecipeModalComponent>);
    modal.ngOnInit();
    expect(modal.adjustmentExplanation(15)).toContain('lepo dopunjuju');
    modal.wine = wine('Chardonnay', 'FULL');
    expect(modal.adjustmentExplanation(-15)).toContain('vino je nešto punije');
    modal.wine = wine('Chardonnay', 'LIGHT');
    expect(modal.adjustmentExplanation(-15)).toContain('Jelo je nešto intenzivnije');
    input.dishIntensity = 'LOW'; modal.wine = wine('Chardonnay', 'FULL');
    expect(modal.adjustmentExplanation(-30)).toContain('vino može nadjačati');
    input.dishIntensity = 'HIGH'; modal.wine = wine('Chardonnay', 'LIGHT');
    expect(modal.adjustmentExplanation(-30)).toContain('jela može nadjačati');
    modal.wine = null; input.dishIntensity = null;
    expect(modal.adjustmentExplanation(undefined)).toBe('Obrazloženje intenziteta nije dostupno.');
  });

  it('u modalu prikazuje odsustvo sosa, sastojke i postojeće bodove', async () => {
    const input = { ...recipe('Tandoori Chicken', 85), spices: [{ name: 'Kari', nationalCuisine: 'INDIJSKA' }] };
    await TestBed.configureTestingModule({
      declarations: [RecipeModalComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { recipe: input, wine: wine('Chardonnay'), recommendation: true } },
        { provide: MatDialogRef, useValue: { close: () => {} } }
      ]
    }).compileComponents();
    const fixture = TestBed.createComponent(RecipeModalComponent);
    fixture.detectChanges();
    const content = fixture.nativeElement.textContent as string;
    expect(content).toContain('Bez sosa');
    expect(content).toContain('Kari');
    expect(content).toContain('Zašto preporučujemo ovo jelo?');
    expect(content).toContain('dodatnih bodova');
    expect(content).toContain('od 115 bodova');
    input.intensityAdjustment = -15;
    input.totalScore = 55;
    fixture.detectChanges();
    const equation = fixture.nativeElement.querySelector('.recipe-modal__equation') as HTMLElement;
    expect(equation.textContent).toContain('oduzetih bodova');
    expect(equation.textContent).toContain('−');
    expect(equation.textContent).not.toContain('-15');
  });
});
