package com.sbnz.service.service.implementation;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import com.sbnz.model.*;
import com.sbnz.service.repository.RecipeRepository;
import com.sbnz.service.repository.WineRepository;

class DroolsRecipeServiceTest {
    private DroolsServiceImpl service;
    private RecipeRepository recipes;
    private WineRepository wines;

    @BeforeEach
    void setup() {
        service = new DroolsServiceImpl();
        recipes = mock(RecipeRepository.class);
        wines = mock(WineRepository.class);
        service.recipeRepository = recipes;
        service.wineRepository = wines;
    }

    @Test
    void ranksAndFiltersByIngredientScoreAdjustmentAndTotal() {
        Wine wine = wine(WineBody.LIGHT, 1L);
        Spice spice = spice(3L);
        wine.setSpiceList(Set.of(spice));
        Recipe highTotal = recipe(1L, MeatIntensity.LOW, PreparationMethod.BOILED, SauceIntensity.NONE);
        Recipe lowerTotal = recipe(1L, MeatIntensity.HIGH, PreparationMethod.BOILED, SauceIntensity.NONE);
        Recipe noIngredientMatch = recipe(2L, MeatIntensity.LOW, PreparationMethod.BOILED, SauceIntensity.NONE);
        Recipe zeroTotal = recipe(2L, MeatIntensity.HIGH, PreparationMethod.BOILED, SauceIntensity.NONE);
        zeroTotal.setSpices(Set.of(spice));
        Recipe missingAdjustment = recipe(1L, MeatIntensity.LOW, null, SauceIntensity.NONE);
        when(wines.findByNameIgnoreCase("wine")).thenReturn(wine);
        when(recipes.findAll()).thenReturn(List.of(lowerTotal, noIngredientMatch, zeroTotal, highTotal, missingAdjustment));

        List<Recipe> result = new ArrayList<>(service.findRecipes("wine"));
        assertEquals(List.of(highTotal, lowerTotal), result);
        assertEquals(65, highTotal.getTotalScore());
        assertEquals(20, lowerTotal.getTotalScore());
        assertEquals(0, noIngredientMatch.getScore());
        assertEquals(-10, zeroTotal.getTotalScore());
        assertNull(missingAdjustment.getIntensityAdjustment());
    }

    @Test
    void unknownWineReturnsEmptyWithoutLoadingRecipes() {
        when(wines.findByNameIgnoreCase("missing")).thenReturn(null);
        assertTrue(service.findRecipes("missing").isEmpty());
        verifyNoInteractions(recipes);
    }

    @Test
    void consecutiveRequestsWithFreshEntitiesUseIndependentState() {
        when(wines.findByNameIgnoreCase("light")).thenReturn(wine(WineBody.LIGHT, 1L));
        when(wines.findByNameIgnoreCase("full")).thenReturn(wine(WineBody.FULL, 1L));
        when(recipes.findAll()).thenAnswer(invocation -> List.of(recipe(1L, MeatIntensity.LOW, PreparationMethod.BOILED, SauceIntensity.NONE)));
        Recipe first = service.findRecipes("light").iterator().next();
        Recipe second = service.findRecipes("full").iterator().next();
        assertEquals(65, first.getTotalScore());
        assertEquals(20, second.getTotalScore());
        assertEquals(50, second.getScore());
    }

    @Test
    void consecutiveRequestsWithReusedEntityMustNotRetainPreviousState() {
        when(wines.findByNameIgnoreCase("light")).thenReturn(wine(WineBody.LIGHT, 1L));
        when(wines.findByNameIgnoreCase("full")).thenReturn(wine(WineBody.FULL, 1L));
        Recipe reused = recipe(1L, MeatIntensity.LOW, PreparationMethod.BOILED, SauceIntensity.NONE);
        when(recipes.findAll()).thenReturn(List.of(reused));
        assertEquals(65, service.findRecipes("light").iterator().next().getTotalScore());
        assertEquals(20, service.findRecipes("full").iterator().next().getTotalScore());
    }

    private static Wine wine(WineBody body, long meatId) {
        Wine wine = new Wine();
        wine.setWineBody(body);
        Meat meat = new Meat();
        meat.setId(meatId);
        wine.setMeatList(Set.of(meat));
        return wine;
    }

    private static Spice spice(long id) {
        Spice spice = new Spice();
        spice.setId(id);
        return spice;
    }

    private static Recipe recipe(long meatId, MeatIntensity intensity, PreparationMethod method, SauceIntensity sauce) {
        Meat meat = new Meat();
        meat.setId(meatId);
        meat.setIntensity(intensity);
        Recipe recipe = new Recipe();
        recipe.setMeat(meat);
        recipe.setPreparationMethod(method);
        recipe.setSauceIntensity(sauce);
        return recipe;
    }
}
