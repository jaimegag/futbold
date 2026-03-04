package com.futbold.tournament;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tournaments")
@RequiredArgsConstructor
public class TournamentController {

    private final TournamentService tournamentService;

    @GetMapping
    public List<TournamentDto.TournamentResponse> getAll() {
        return tournamentService.findAll();
    }

    @GetMapping("/{id}")
    public TournamentDto.TournamentResponse getById(@PathVariable Long id) {
        return tournamentService.findById(id);
    }

    @PostMapping
    public ResponseEntity<TournamentDto.TournamentResponse> create(
            @Valid @RequestBody TournamentDto.CreateTournamentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tournamentService.create(req));
    }

    @PutMapping("/{id}")
    public TournamentDto.TournamentResponse update(
            @PathVariable Long id,
            @Valid @RequestBody TournamentDto.UpdateTournamentRequest req) {
        return tournamentService.update(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tournamentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
