package com.futbold.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * The manager login, bound from the {@code manager.*} keys. Both values are required: a missing,
 * blank or unresolved value fails startup.
 */
@ConfigurationProperties("manager")
public record ManagerProperties(String username, String password) {

    public ManagerProperties {
        RequiredProperty.of("manager.username", username);
        RequiredProperty.of("manager.password", password);
    }

    /** Masks the password, which the generated record toString() would print. */
    @Override
    public String toString() {
        return "ManagerProperties[username=" + username + ", password=****]";
    }
}
