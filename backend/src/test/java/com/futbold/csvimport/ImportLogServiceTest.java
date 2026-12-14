package com.futbold.csvimport;

import com.futbold.match.Match;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit test for ImportLogService's mapping (D-07): field copy, the "vs {opponent} — MMM d" label,
 * a null label when the match is gone, and the repository's order kept. Plain MockitoExtension
 * test, no Spring context, so it runs on the fast {@code ./mvnw -B test} path. The "MMM d" label
 * uses the JVM default locale, so the exact "Mar 10" assumes an English default locale.
 */
@ExtendWith(MockitoExtension.class)
class ImportLogServiceTest {

    @Mock
    ImportLogRepository importLogRepository;

    @Test
    void list_mapsEveryFieldAndTheMatchLabel_inRepositoryOrder() {
        Match match = Match.builder()
                .opponent("Rivals FC")
                .matchDate(LocalDate.of(2025, 3, 10))
                .build();
        Instant newer = Instant.parse("2025-03-11T10:00:00Z");
        Instant older = Instant.parse("2025-03-01T09:00:00Z");
        ImportLog withMatch = ImportLog.builder()
                .id(2L).importedAt(newer).filename("game-2.csv").rowCount(14).match(match).build();
        ImportLog withoutMatch = ImportLog.builder()
                .id(1L).importedAt(older).filename("game-1.csv").rowCount(9).match(null).build();
        when(importLogRepository.findAllByOrderByImportedAtDesc())
                .thenReturn(List.of(withMatch, withoutMatch));

        List<ImportLogDto.ImportLogEntry> result = new ImportLogService(importLogRepository).list();

        assertThat(result).hasSize(2);
        assertThat(result).extracting(ImportLogDto.ImportLogEntry::id).containsExactly(2L, 1L);

        ImportLogDto.ImportLogEntry first = result.get(0);
        assertThat(first.id()).isEqualTo(2L);
        assertThat(first.importedAt()).isEqualTo(newer);
        assertThat(first.filename()).isEqualTo("game-2.csv");
        assertThat(first.rowCount()).isEqualTo(14);
        assertThat(first.matchLabel()).isEqualTo("vs Rivals FC — Mar 10");

        ImportLogDto.ImportLogEntry second = result.get(1);
        assertThat(second.id()).isEqualTo(1L);
        assertThat(second.importedAt()).isEqualTo(older);
        assertThat(second.filename()).isEqualTo("game-1.csv");
        assertThat(second.rowCount()).isEqualTo(9);
        assertThat(second.matchLabel()).isNull();

        verify(importLogRepository, times(1)).findAllByOrderByImportedAtDesc();
    }

    @Test
    void list_withNoImports_returnsEmptyList() {
        when(importLogRepository.findAllByOrderByImportedAtDesc()).thenReturn(List.of());

        assertThat(new ImportLogService(importLogRepository).list()).isEmpty();
    }
}
