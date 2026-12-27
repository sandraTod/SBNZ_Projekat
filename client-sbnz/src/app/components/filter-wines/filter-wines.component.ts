import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Wine } from '../../model/wine';
import { WineColor } from '../../model/wineColor';
import { WineSugar } from '../../model/wineSugar';
import { getWineCharacteristics } from '../../model/wine-display';
import { getWineDescriptionFirstSentence, getWinePresentation } from '../../model/wine-presentation';
import { UserService } from '../../services/user.service';
import { WinePresentationModalComponent } from '../wine-presentation-modal/wine-presentation-modal.component';

@Component({
  selector: 'app-filter-wines',
  templateUrl: './filter-wines.component.html',
  styleUrls: ['./filter-wines.component.css']
})
export class FilterWinesComponent implements OnInit {
  filterForm!: FormGroup;
  wineList: Wine[] = [];
  wineYears: number[] = [];
  searched = false;
  loading = false;
  loadError = false;
  readonly wineSugars = Object.values(WineSugar);
  readonly wineColors = Object.values(WineColor);
  readonly getWinePresentation = getWinePresentation;
  readonly getWineCharacteristics = getWineCharacteristics;
  readonly firstSentence = getWineDescriptionFirstSentence;
  private requestVersion = 0;
  private collectionRequestVersion = 0;

  constructor(private userService: UserService, private fb: FormBuilder, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.filterForm = this.fb.group({ year: [null], wineSugar: [null], wineColor: [null] });
    this.filterWines();
  }

  filterWines(): void {
    const version = ++this.requestVersion;
    const criteria = this.filterForm.value;
    const fullCollection = !criteria.year && !criteria.wineSugar && !criteria.wineColor;
    if (fullCollection) { this.collectionRequestVersion = version; }
    this.loading = true;
    this.loadError = false;
    this.userService.filterWines(criteria).subscribe({
      next: wines => {
        if (fullCollection && version === this.collectionRequestVersion) {
          this.wineYears = Array.from(new Set(wines.map(wine => wine.year)
            .filter(year => Number.isInteger(year) && year > 0))).sort((a, b) => b - a);
        }
        if (version !== this.requestVersion) { return; }
        this.wineList = wines;
        this.searched = true;
        this.loading = false;
      },
      error: () => {
        if (version !== this.requestVersion) { return; }
        this.loading = false;
        this.loadError = true;
      }
    });
  }

  resetFilters(): void {
    this.filterForm.reset({ year: null, wineSugar: null, wineColor: null });
    this.filterWines();
  }

  moreDetails(wine: Wine): void {
    const isDessert = wine.isDessert === true || wine.name?.trim().toLowerCase() === 'riesling';
    this.dialog.open(WinePresentationModalComponent, {
      width: '960px', maxWidth: '94vw', maxHeight: '90vh',
      panelClass: 'wine-presentation-dialog', data: { ...wine, isDessert }
    });
  }
}
