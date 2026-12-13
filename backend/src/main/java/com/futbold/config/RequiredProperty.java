package com.futbold.config;

import java.util.List;

/**
 * Checks for required configuration values. A value that is null, blank or still holds an
 * unresolved {@code ${...}} placeholder (the binder keeps an unresolvable placeholder as literal
 * text) fails startup. The message names the key and never the value.
 */
final class RequiredProperty {

    private RequiredProperty() {
    }

    static String of(String key, String value) {
        if (value == null || value.isBlank() || value.contains("${")) {
            throw new IllegalStateException(
                "Required property '" + key + "' is missing, blank or an unresolved ${...} placeholder");
        }
        return value;
    }

    /** A required list: null or empty fails, and every element is checked like a single value. */
    static List<String> ofList(String key, List<String> values) {
        if (values == null || values.isEmpty()) {
            throw new IllegalStateException(
                "Required property '" + key + "' is missing, blank or an unresolved ${...} placeholder");
        }
        values.forEach(element -> of(key, element));
        return List.copyOf(values);
    }
}
