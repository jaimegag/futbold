package com.futbold.csvimport;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/import-log")
@RequiredArgsConstructor
public class ImportLogController {

    private final ImportLogService importLogService;

    @GetMapping
    public List<ImportLogDto.ImportLogEntry> list() {
        return importLogService.list();
    }
}
