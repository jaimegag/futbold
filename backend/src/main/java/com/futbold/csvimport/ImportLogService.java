package com.futbold.csvimport;

import com.futbold.match.Match;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

/**
 * Owns the import-log read and its read-only transaction: open-in-view is false
 * (application.yml), and the match label reads the lazy {@code match} association.
 */
@Service
@RequiredArgsConstructor
public class ImportLogService {

    /** English month names, so the label does not follow the JVM default locale. */
    private static final DateTimeFormatter MATCH_LABEL_DATE =
        DateTimeFormatter.ofPattern("MMM d", Locale.ENGLISH);

    private final ImportLogRepository importLogRepository;

    @Transactional(readOnly = true)
    public List<ImportLogDto.ImportLogEntry> list() {
        return importLogRepository.findAllByOrderByImportedAtDesc()
            .stream()
            .map(log -> {
                String matchLabel = null;
                if (log.getMatch() != null) {
                    Match m = log.getMatch();
                    String dateStr = m.getMatchDate().format(MATCH_LABEL_DATE);
                    matchLabel = "vs " + m.getOpponent() + " — " + dateStr;
                }
                return new ImportLogDto.ImportLogEntry(
                    log.getId(),
                    log.getImportedAt(),
                    log.getFilename(),
                    log.getRowCount(),
                    matchLabel
                );
            })
            .toList();
    }
}
