import { RecipeModalComponent } from './../recipe-modal/recipe-modal.component';
import { UserService } from './../../services/user.service';
import { Component, OnInit } from '@angular/core';
import { Wine } from 'src/app/model/wine';
import { Recipe } from 'src/app/model/recipe';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-recipes-by-wine',
  templateUrl: './recipes-by-wine.component.html',
  styleUrls: ['./recipes-by-wine.component.css']
})
export class RecipesByWineComponent implements OnInit {

  wineName!: String;
  recipes: Recipe[] = [];
  searched = false;
  selectedWine: Wine | null = null;
  private searchId = 0;
  constructor(private userService: UserService, private dialog: MatDialog, private route: ActivatedRoute) { }

  ngOnInit(): void {
    const wineName = this.route.snapshot.queryParamMap.get('wine');
    if (wineName?.trim()) {
      this.wineName = wineName;
      this.findRecipes();
    }
  }

  findRecipes(){
    const wineName = String(this.wineName);
    const searchId = ++this.searchId;
    forkJoin({
      recipes: this.userService.findReciperByWine(wineName),
      wines: this.userService.filterWines({}).pipe(catchError(() => of([] as Wine[])))
    }).subscribe(({ recipes, wines }) => {
      if (searchId !== this.searchId) { return; }
      this.recipes = recipes;
      this.selectedWine = wines.find(wine => wine.name?.toLowerCase() === wineName.toLowerCase()) ?? null;
      this.searched = true;
    });

  }
  
  openRecipeDetails(recipe: Recipe){
    var popup = this.dialog.open(RecipeModalComponent,{

      width: '50%',
      height: '500px',
      data:{
        recipe: recipe,
        wine: this.selectedWine,
        recommendation: true
      } 

    });
  }

}
