package com.sbnz.kjar;

import static org.junit.jupiter.api.Assertions.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.kie.api.KieBase;
import org.kie.api.builder.Message;
import org.kie.api.event.rule.AfterMatchFiredEvent;
import org.kie.api.event.rule.DefaultAgendaEventListener;
import org.kie.api.io.ResourceType;
import org.kie.api.runtime.KieSession;
import org.kie.api.runtime.rule.FactHandle;
import org.kie.internal.utils.KieHelper;

import com.sbnz.model.*;

class TrecaGrupaRulesTest {
    private static KieBase base;
    private static final String MEAT_RULE = "Recept sadrzi meso";
    private static final String SAUCE_RULE = "Recept sadrzi sos";
    private static final String SPICE_RULE = "Recept sadrzi bar jedan zacin ";

    @BeforeAll
    static void compileRules() {
        KieHelper helper = new KieHelper();
        helper.addResource(org.kie.api.KieServices.Factory.get().getResources()
                .newClassPathResource("rules/trecaGrupa.drl"), ResourceType.DRL);
        var results = helper.verify();
        assertFalse(results.hasMessages(Message.Level.ERROR), () -> results.getMessages().toString());
        base = helper.build();
    }

    @Test
    void derivesEveryValidCombinationOnlyOnce() {
        for (MeatIntensity intensity : MeatIntensity.values()) {
            for (PreparationMethod method : PreparationMethod.values()) {
                KieSession session = base.newKieSession();
                try {
                    Recipe recipe = recipe(intensity, method);
                    session.insert(recipe);
                    assertEquals(1, session.fireAllRules(), intensity + " / " + method);
                    boolean strong = method == PreparationMethod.BAKED
                            || method == PreparationMethod.GRILLED || method == PreparationMethod.FRIED;
                    DishIntensity expected = switch (intensity) {
                        case LOW -> strong ? DishIntensity.MEDIUM : DishIntensity.LOW;
                        case MEDIUM -> strong ? DishIntensity.HIGH : DishIntensity.MEDIUM;
                        case HIGH -> DishIntensity.HIGH;
                    };
                    assertEquals(expected, recipe.getBaseDishIntensity(), intensity + " / " + method);
                    assertEquals(0, session.fireAllRules());
                } finally {
                    session.dispose();
                }
            }
        }
    }

    @Test
    void missingInputsLeaveIntensityUnset() {
        Recipe noMeat = new Recipe();
        noMeat.setPreparationMethod(PreparationMethod.BAKED);
        Recipe noIntensity = recipe(null, PreparationMethod.BAKED);
        Recipe noMethod = recipe(MeatIntensity.LOW, null);
        for (Recipe recipe : new Recipe[] { noMeat, noIntensity, noMethod, new Recipe() }) {
            KieSession session = base.newKieSession();
            try {
                session.insert(recipe);
                assertEquals(0, session.fireAllRules());
                assertNull(recipe.getBaseDishIntensity());
            } finally {
                session.dispose();
            }
        }
    }

    @Test
    void scoringAndDerivationFireOnceTogether() {
        Fixture f = new Fixture(PreparationMethod.BAKED);
        try {
            f.session.insert(f.wine);
            f.session.insert(f.recipe);
            f.session.fireAllRules();
            assertEquals(DishIntensity.MEDIUM, f.recipe.getBaseDishIntensity());
            f.assertSingleScoring();
            assertEquals(0, f.session.fireAllRules());
        } finally {
            f.session.dispose();
        }
    }

    @Test
    void derivingAfterScoringDoesNotScoreAgain() {
        Fixture f = new Fixture(null);
        try {
            f.session.insert(f.wine);
            FactHandle handle = f.session.insert(f.recipe);
            f.session.fireAllRules();
            assertNull(f.recipe.getBaseDishIntensity());
            f.assertSingleScoring();

            f.recipe.setPreparationMethod(PreparationMethod.BAKED);
            f.session.update(handle, f.recipe, "preparationMethod");
            f.session.fireAllRules();
            assertEquals(DishIntensity.MEDIUM, f.recipe.getBaseDishIntensity());
            f.assertSingleScoring();
            assertEquals(0, f.session.fireAllRules());
        } finally {
            f.session.dispose();
        }
    }

    @Test
    void derivesAllTwelveSecondLevelCombinations() {
        for (DishIntensity initial : DishIntensity.values()) {
            for (SauceIntensity sauce : SauceIntensity.values()) {
                KieSession session = base.newKieSession();
                try {
                    Recipe recipe = new Recipe();
                    recipe.setBaseDishIntensity(initial);
                    recipe.setSauceIntensity(sauce);
                    session.insert(recipe);
                    assertEquals(1, session.fireAllRules(), initial + " / " + sauce);
                    assertEquals(expectedFinal(initial, sauce), recipe.getDishIntensity(), initial + " / " + sauce);
                    assertEquals(0, session.fireAllRules());
                } finally {
                    session.dispose();
                }
            }
        }
    }

    @Test
    void derivesAllEightyFourCombinationsInOrder() {
        for (MeatIntensity meat : MeatIntensity.values()) {
            for (PreparationMethod method : PreparationMethod.values()) {
                for (SauceIntensity sauce : SauceIntensity.values()) {
                    KieSession session = base.newKieSession();
                    try {
                        Recipe recipe = recipe(meat, method);
                        recipe.setSauceIntensity(sauce);
                        session.addEventListener(new DefaultAgendaEventListener() {
                            @Override
                            public void afterMatchFired(AfterMatchFiredEvent event) {
                                if (recipe.getDishIntensity() != null) {
                                    assertNotNull(recipe.getBaseDishIntensity(), "Final intensity preceded base intensity");
                                }
                            }
                        });
                        session.insert(recipe);
                        String label = meat + " / " + method + " / " + sauce;
                        assertEquals(2, session.fireAllRules(), label);
                        boolean strong = method == PreparationMethod.BAKED
                                || method == PreparationMethod.GRILLED || method == PreparationMethod.FRIED;
                        DishIntensity expectedBase = switch (meat) {
                            case LOW -> strong ? DishIntensity.MEDIUM : DishIntensity.LOW;
                            case MEDIUM -> strong ? DishIntensity.HIGH : DishIntensity.MEDIUM;
                            case HIGH -> DishIntensity.HIGH;
                        };
                        assertEquals(expectedBase, recipe.getBaseDishIntensity(), label);
                        assertEquals(expectedFinal(expectedBase, sauce), recipe.getDishIntensity(), label);
                        assertEquals(0, session.fireAllRules(), label);
                    } finally {
                        session.dispose();
                    }
                }
            }
        }
    }

    @Test
    void incompleteSecondLevelInputsDoNotInferFinalIntensity() {
        for (SauceIntensity sauce : SauceIntensity.values()) {
            Recipe noBase = new Recipe();
            noBase.setSauceIntensity(sauce);
            KieSession session = base.newKieSession();
            try {
                session.insert(noBase);
                assertEquals(0, session.fireAllRules());
                assertNull(noBase.getDishIntensity());
            } finally {
                session.dispose();
            }
        }
        for (DishIntensity initial : DishIntensity.values()) {
            Recipe noSauceIntensity = new Recipe();
            noSauceIntensity.setBaseDishIntensity(initial);
            KieSession session = base.newKieSession();
            try {
                session.insert(noSauceIntensity);
                assertEquals(0, session.fireAllRules());
                assertNull(noSauceIntensity.getDishIntensity());
            } finally {
                session.dispose();
            }
        }
    }

    @Test
    void bothInferenceLevelsAfterScoringDoNotRescore() {
        Fixture f = new Fixture(null);
        try {
            f.session.insert(f.wine);
            FactHandle handle = f.session.insert(f.recipe);
            f.session.fireAllRules();
            f.assertSingleScoring();
            assertNull(f.recipe.getDishIntensity());
            f.recipe.setPreparationMethod(PreparationMethod.BAKED);
            f.recipe.setSauceIntensity(SauceIntensity.HIGH);
            f.session.update(handle, f.recipe, "preparationMethod", "sauceIntensity");
            f.session.fireAllRules();
            assertEquals(DishIntensity.MEDIUM, f.recipe.getBaseDishIntensity());
            assertEquals(DishIntensity.HIGH, f.recipe.getDishIntensity());
            f.assertSingleScoring();
            assertEquals(0, f.session.fireAllRules());
        } finally {
            f.session.dispose();
        }
    }

    @Test
    void thirdLevelCoversNineCombinationsAndDoesNotChangeScore() {
        for (DishIntensity dish : DishIntensity.values()) {
            for (WineBody body : WineBody.values()) {
                KieSession session = base.newKieSession();
                try {
                    Wine wine = new Wine();
                    wine.setWineBody(body);
                    Recipe recipe = new Recipe();
                    recipe.setDishIntensity(dish);
                    recipe.setScore(73);
                    session.insert(wine);
                    session.insert(recipe);
                    assertEquals(1, session.fireAllRules(), dish + " / " + body);
                    int difference = Math.abs(dish.getLevel() - body.getLevel());
                    assertEquals(difference == 0 ? 15 : difference == 1 ? -15 : -30,
                            recipe.getIntensityAdjustment(), dish + " / " + body);
                    assertEquals(73, recipe.getScore());
                    assertNull(recipe.getTotalScore());
                    assertEquals(0, session.fireAllRules());
                } finally {
                    session.dispose();
                }
            }
        }
    }

    @Test
    void missingThirdLevelInputsDoNotProduceAdjustment() {
        for (DishIntensity dish : DishIntensity.values()) {
            KieSession session = base.newKieSession();
            try {
                Recipe recipe = new Recipe();
                recipe.setDishIntensity(dish);
                session.insert(recipe);
                session.insert(new Wine());
                assertEquals(0, session.fireAllRules());
                assertNull(recipe.getIntensityAdjustment());
            } finally { session.dispose(); }
        }
        for (WineBody body : WineBody.values()) {
            KieSession session = base.newKieSession();
            try {
                Wine wine = new Wine();
                wine.setWineBody(body);
                Recipe recipe = new Recipe();
                session.insert(wine);
                session.insert(recipe);
                assertEquals(0, session.fireAllRules());
                assertNull(recipe.getIntensityAdjustment());
            } finally { session.dispose(); }
        }
    }

    @Test
    void allThreeLevelsFollowScoringWithoutDuplicateAwards() {
        Fixture f = new Fixture(null);
        try {
            f.wine.setWineBody(WineBody.FULL);
            f.session.insert(f.wine);
            FactHandle handle = f.session.insert(f.recipe);
            f.session.fireAllRules();
            f.assertSingleScoring();
            assertNull(f.recipe.getIntensityAdjustment());
            f.recipe.setPreparationMethod(PreparationMethod.BAKED);
            f.recipe.setSauceIntensity(SauceIntensity.NONE);
            f.session.update(handle, f.recipe, "preparationMethod", "sauceIntensity");
            f.session.fireAllRules();
            assertEquals(DishIntensity.MEDIUM, f.recipe.getBaseDishIntensity());
            assertEquals(DishIntensity.MEDIUM, f.recipe.getDishIntensity());
            assertEquals(-15, f.recipe.getIntensityAdjustment());
            assertNull(f.recipe.getTotalScore());
            f.assertSingleScoring();
            assertEquals(0, f.session.fireAllRules());
            f.session.update(handle, f.recipe, "dishIntensity");
            f.session.fireAllRules();
            assertEquals(-15, f.recipe.getIntensityAdjustment());
            f.assertSingleScoring();
            assertEquals(0, f.session.fireAllRules());
        } finally { f.session.dispose(); }
    }

    private static DishIntensity expectedFinal(DishIntensity initial, SauceIntensity sauce) {
        return switch (sauce) {
            case NONE, LOW -> initial;
            case MEDIUM -> initial == DishIntensity.HIGH ? DishIntensity.HIGH : DishIntensity.MEDIUM;
            case HIGH -> DishIntensity.HIGH;
        };
    }

    private static Recipe recipe(MeatIntensity intensity, PreparationMethod method) {
        Meat meat = new Meat();
        meat.setId(1L);
        meat.setIntensity(intensity);
        Recipe recipe = new Recipe();
        recipe.setMeat(meat);
        recipe.setPreparationMethod(method);
        return recipe;
    }

    private static class Fixture {
        final KieSession session = base.newKieSession();
        final Recipe recipe;
        final Wine wine = new Wine();
        final Map<String, Integer> fired = new HashMap<>();

        Fixture(PreparationMethod method) {
            recipe = recipe(MeatIntensity.LOW, method);
            Sauce sauce = new Sauce();
            sauce.setId(2L);
            Spice spice = new Spice();
            spice.setId(3L);
            recipe.setSauce(sauce);
            recipe.setSpices(Set.of(spice));
            wine.setMeatList(Set.of(recipe.getMeat()));
            wine.setSauceList(Set.of(sauce));
            wine.setSpiceList(Set.of(spice));
            session.addEventListener(new DefaultAgendaEventListener() {
                @Override
                public void afterMatchFired(AfterMatchFiredEvent event) {
                    fired.merge(event.getMatch().getRule().getName(), 1, Integer::sum);
                }
            });
        }

        void assertSingleScoring() {
            assertEquals(100, recipe.getScore(), fired.toString());
            assertEquals(1, fired.getOrDefault(MEAT_RULE, 0));
            assertEquals(1, fired.getOrDefault(SAUCE_RULE, 0));
            assertEquals(1, fired.getOrDefault(SPICE_RULE, 0));
        }
    }
}
