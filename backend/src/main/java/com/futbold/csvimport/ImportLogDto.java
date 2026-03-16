package com.futbold.csvimport;

import java.time.Instant;

public class ImportLogDto {

    public record ImportLogEntry(
        Long id,
        Instant importedAt,
        String filename,
        int rowCount,
        String matchLabel   // "vs Rivals FC — Mar 10" or null if match deleted
    ) {}
}
