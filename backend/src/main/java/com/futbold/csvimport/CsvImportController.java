package com.futbold.csvimport;

import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/import")
@RequiredArgsConstructor
public class CsvImportController {

    private final CsvImportService csvImportService;

    @PostMapping(value = "/parse", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CsvImportDto.ParseResponse parse(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "mode", defaultValue = "create") String mode,
            @RequestParam(value = "matchId", required = false) Long matchId) {
        return csvImportService.parse(file, mode, matchId);
    }

    @PostMapping("/confirm")
    public ResponseEntity<CsvImportDto.ConfirmResponse> confirm(
            @RequestBody CsvImportDto.ConfirmRequest req) {
        return ResponseEntity.ok(csvImportService.confirm(req, req.filename()));
    }
}
