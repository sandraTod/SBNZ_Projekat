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
