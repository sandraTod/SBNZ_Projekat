package com.sbnz.service.service.implementation;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.sbnz.model.Meat;
import com.sbnz.model.MeatIntensity;
import com.sbnz.model.Wine;
import com.sbnz.model.WineBody;
import com.sbnz.service.repository.MeatRepository;
import com.sbnz.service.repository.WineRepository;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class WineMeatAttributesTest {
    @Test
    void addingEntitiesPassesAttributesToRepository() {
        WineRepository wines = mock(WineRepository.class);
        MeatRepository meats = mock(MeatRepository.class);
        WineServiceImpl wineService = new WineServiceImpl();
        MeatServiceImpl meatService = new MeatServiceImpl();
        ReflectionTestUtils.setField(wineService, "wineRepository", wines);
        meatService.meatRepository = meats;
        Wine wine = new Wine();
        wine.setWineBody(WineBody.MEDIUM);
        Meat meat = new Meat();
        meat.setIntensity(MeatIntensity.LOW);
        wineService.addWine(wine);
        meatService.addMeat(meat);
        verify(wines).save(argThat(value -> value.getWineBody() == WineBody.MEDIUM));
        verify(meats).save(argThat(value -> value.getIntensity() == MeatIntensity.LOW));
    }

    @Test
    void updateWinePersistsBody() {
        WineRepository repository = mock(WineRepository.class);
        WineServiceImpl service = new WineServiceImpl();
        ReflectionTestUtils.setField(service, "wineRepository", repository);
        Wine stored = new Wine();
        Wine update = new Wine();
        update.setId(1L);
        update.setWineBody(WineBody.FULL);
        when(repository.getReferenceById(1L)).thenReturn(stored);
        when(repository.save(any(Wine.class))).thenAnswer(call -> call.getArgument(0));
        service.updateWine(update);
        assertEquals(WineBody.FULL, stored.getWineBody());
        verify(repository).save(stored);
    }

    @Test
    void updateMeatPersistsIntensity() {
        MeatRepository repository = mock(MeatRepository.class);
        MeatServiceImpl service = new MeatServiceImpl();
        service.meatRepository = repository;
        Meat stored = new Meat();
        Meat update = new Meat();
        update.setId(2L);
        update.setIntensity(MeatIntensity.HIGH);
        when(repository.getReferenceById(2L)).thenReturn(stored);
        when(repository.save(any(Meat.class))).thenAnswer(call -> call.getArgument(0));
        service.updateMeat(update);
        assertEquals(MeatIntensity.HIGH, stored.getIntensity());
        verify(repository).save(stored);
    }
}
