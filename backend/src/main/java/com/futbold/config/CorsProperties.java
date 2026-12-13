package com.futbold.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * The CORS allowed origins, bound from {@code app.allowed-origin}. The binder splits the
 * comma-separated value into a trimmed list. At least one origin is required, and every element
 * must be non-blank and free of an unresolved placeholder.
 */
@ConfigurationProperties("app")
public record CorsProperties(List<String> allowedOrigin) {

    public CorsProperties {
        allowedOrigin = RequiredProperty.ofList("app.allowed-origin", allowedOrigin);
    }
}
