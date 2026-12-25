package com.sbnz.service.service.implementation;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.sbnz.model.User;
import com.sbnz.service.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

class UserServicePasswordTest {
    @Test
    void updateWithoutPasswordPreservesStoredHashAndNewPasswordIsEncoded() {
        UserRepository repository = mock(UserRepository.class);
        UserServiceImpl service = new UserServiceImpl();
        service.userRepository = repository;
        User stored = new User();
        stored.setPassword("existing-hash");
        when(repository.getReferenceById(1L)).thenReturn(stored);
        when(repository.save(any(User.class))).thenAnswer(call -> call.getArgument(0));
        User update = new User();
        update.setId(1L);

        service.updateUser(update);
        assertEquals("existing-hash", stored.getPassword());
        update.setPassword("");
        service.updateUser(update);
        assertEquals("existing-hash", stored.getPassword());
        update.setPassword("new-secret");
        service.updateUser(update);
        assertNotEquals("new-secret", stored.getPassword());
        assertTrue(new BCryptPasswordEncoder().matches("new-secret", stored.getPassword()));
    }
}
