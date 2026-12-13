package com.futbold.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * The photo upload directory, bound from {@code app.upload.dir}. Shared by
 * StorageConfig (local storage) and WebConfig (the photo resource handler).
 */
@ConfigurationProperties("app.upload")
public record UploadProperties(@DefaultValue("uploads/photos") String dir) {
}
