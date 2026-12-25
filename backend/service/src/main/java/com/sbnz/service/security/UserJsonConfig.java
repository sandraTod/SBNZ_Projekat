package com.sbnz.service.security;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.sbnz.model.User;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class UserJsonConfig {
    @Bean
    Jackson2ObjectMapperBuilderCustomizer userPasswordWriteOnly() {
        return builder -> builder.mixIn(User.class, UserPasswordMixin.class);
    }

    private abstract static class UserPasswordMixin {
        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        abstract String getPassword();
    }
}
