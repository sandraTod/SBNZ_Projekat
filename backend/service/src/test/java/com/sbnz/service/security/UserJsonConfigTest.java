package com.sbnz.service.security;

import static org.junit.jupiter.api.Assertions.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sbnz.model.User;
import org.junit.jupiter.api.Test;
import org.springframework.http.converter.json.Jackson2ObjectMapperBuilder;

class UserJsonConfigTest {
    @Test
    void passwordIsAcceptedOnInputButNeverSerialized() throws Exception {
        Jackson2ObjectMapperBuilder builder = Jackson2ObjectMapperBuilder.json();
        new UserJsonConfig().userPasswordWriteOnly().customize(builder);
        ObjectMapper mapper = builder.build();

        User user = mapper.readValue("{\"username\":\"user@example.com\",\"password\":\"secret\"}", User.class);
        assertEquals("secret", user.getPassword());
        String json = mapper.writeValueAsString(user);
        assertFalse(json.contains("password"));
        assertFalse(json.contains("secret"));
        assertTrue(json.contains("user@example.com"));
        assertFalse(mapper.writeValueAsString(java.util.List.of(user)).contains("password"));
    }
}
