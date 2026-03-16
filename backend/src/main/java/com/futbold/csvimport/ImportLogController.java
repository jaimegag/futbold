package com.futbold.csvimport;

import com.futbold.match.Match;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/import-log")
@RequiredArgsConstructor
public class ImportLogController {

    private final ImportLogRepository importLogRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public List<ImportLogDto.ImportLogEntry> list() {
        return importLogRepository.findAllByOrderByImportedAtDesc()
            .stream()
            .map(log -> {
                String matchLabel = null;
                if (log.getMatch() != null) {
                    Match m = log.getMatch();
                    String dateStr = m.getMatchDate().format(
                        DateTimeFormatter.ofPattern("MMM d")
                    );
                    matchLabel = "vs " + m.getOpponent() + " \u2014 " + dateStr;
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
