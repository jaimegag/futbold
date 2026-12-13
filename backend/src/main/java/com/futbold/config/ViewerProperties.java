package com.futbold.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * The optional read-only viewer login, bound from the {@code viewer.*} keys. No check applies:
 * a half-set or absent viewer simply registers no user (see {@link #isEnabled()}).
 */
@ConfigurationProperties("viewer")
public record ViewerProperties(String username, String password) {

    /** True only when both values are non-null and non-blank. */
    public boolean isEnabled() {
        return username != null && !username.isBlank()
            && password != null && !password.isBlank();
    }

    /** Masks the password, which the generated record toString() would print. */
    @Override
    public String toString() {
        return "ViewerProperties[username=" + username + ", password=" + (password == null ? null : "****") + "]";
    }
}
