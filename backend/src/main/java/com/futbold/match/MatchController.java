package com.futbold.match;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    @GetMapping
    public List<MatchDto.MatchResponse> getAll() {
        return matchService.findAll();
    }

    @GetMapping("/{id}")
    public MatchDto.MatchResponse getById(@PathVariable Long id) {
        return matchService.findById(id);
    }

    @PostMapping
    public ResponseEntity<MatchDto.MatchResponse> create(
            @Valid @RequestBody MatchDto.CreateMatchRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(matchService.create(req));
    }

    @PutMapping("/{id}")
    public MatchDto.MatchResponse update(
            @PathVariable Long id,
            @Valid @RequestBody MatchDto.UpdateMatchRequest req) {
        return matchService.update(id, req);
    }

    @PatchMapping("/{id}/score")
    public MatchDto.MatchResponse updateScore(
            @PathVariable Long id,
            @Valid @RequestBody MatchDto.UpdateScoreRequest req) {
        return matchService.updateScore(id, req);
    }

    @PatchMapping("/{id}/status")
    public MatchDto.MatchResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody MatchDto.UpdateStatusRequest req) {
        return matchService.updateStatus(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        matchService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/squad")
    public List<MatchDto.SquadEntryResponse> getSquad(@PathVariable Long id) {
        return matchService.getSquad(id);
    }

    @PutMapping("/{id}/squad")
    public List<MatchDto.SquadEntryResponse> updateSquad(
            @PathVariable Long id,
            @RequestBody MatchDto.UpdateSquadRequest req,
            @RequestParam(defaultValue = "false") boolean unlock) {
        return matchService.updateSquad(id, req, unlock);
    }

    @GetMapping("/{id}/events")
    public List<MatchDto.MatchEventResponse> getEvents(@PathVariable Long id) {
        return matchService.getEvents(id);
    }

    @PostMapping("/{id}/events")
    public List<MatchDto.MatchEventResponse> bulkReplaceEvents(
            @PathVariable Long id,
            @RequestBody MatchDto.BulkEventsRequest req) {
        return matchService.bulkReplaceEvents(id, req);
    }
}
