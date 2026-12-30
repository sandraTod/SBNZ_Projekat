import { Meat } from '../model/meat';
import { Sauce } from '../model/sauce';
import { Spice } from '../model/spice';
import { Wine } from '../model/wine';
import { MeatService } from '../services/meat.service';
import { SauceService } from '../services/sauce.service';
import { SpiceService } from '../services/spice.service';

export class WineFormState {
  wine!: Wine;
  isEdit = false;
  saving = false;
  errorText = '';
  notAddedMeats: Meat[] = [];
  notAddedSauces: Sauce[] = [];
  notAddedSpices: Spice[] = [];
  selectedMeat: number | null = null;
  selectedSauce: number | null = null;
  selectedSpice: number | null = null;

  constructor(private meats: MeatService, private sauces: SauceService, private spices: SpiceService) {}

  loadIngredients(): void {
    this.meats.getAllMeat().subscribe({ next: items => {
      this.notAddedMeats = items.filter(item => !this.wine.meatList.some(selected => selected.id === item.id));
      this.selectedMeat = this.notAddedMeats[0]?.id ?? null;
    }, error: () => { this.errorText = 'Nije moguće učitati meso.'; } });
    this.sauces.getAllSauces().subscribe({ next: items => {
      this.notAddedSauces = items.filter(item => !this.wine.sauceList.some(selected => selected.id === item.id));
      this.selectedSauce = this.notAddedSauces[0]?.id ?? null;
    }, error: () => { this.errorText = 'Nije moguće učitati sosove.'; } });
    this.spices.getAllSpices().subscribe({ next: items => {
      this.notAddedSpices = items.filter(item => !this.wine.spiceList.some(selected => selected.id === item.id));
      this.selectedSpice = this.notAddedSpices[0]?.id ?? null;
    }, error: () => { this.errorText = 'Nije moguće učitati začine.'; } });
  }

  private add<T extends { id?: number }>(available: T[], selected: T[], id: number | null): void {
    const index = available.findIndex(item => item.id === id);
    if (index < 0 || selected.some(item => item.id === id)) { return; }
    selected.push(available[index]);
    available.splice(index, 1);
  }
  private remove<T extends { id?: number }>(available: T[], selected: T[], index: number): void {
    if (index < 0 || index >= selected.length) { return; }
    const item = selected.splice(index, 1)[0];
    if (!available.some(candidate => candidate.id === item.id)) { available.push(item); }
  }
  addMeat(): void { this.add(this.notAddedMeats, this.wine.meatList, this.selectedMeat); this.selectedMeat = this.notAddedMeats[0]?.id ?? null; }
  addSauce(): void { this.add(this.notAddedSauces, this.wine.sauceList, this.selectedSauce); this.selectedSauce = this.notAddedSauces[0]?.id ?? null; }
  addSpice(): void { this.add(this.notAddedSpices, this.wine.spiceList, this.selectedSpice); this.selectedSpice = this.notAddedSpices[0]?.id ?? null; }
  removeMeat(index: number): void { this.remove(this.notAddedMeats, this.wine.meatList, index); this.selectedMeat ??= this.notAddedMeats[0]?.id ?? null; }
  removeSauce(index: number): void { this.remove(this.notAddedSauces, this.wine.sauceList, index); this.selectedSauce ??= this.notAddedSauces[0]?.id ?? null; }
  removeSpice(index: number): void { this.remove(this.notAddedSpices, this.wine.spiceList, index); this.selectedSpice ??= this.notAddedSpices[0]?.id ?? null; }
}
