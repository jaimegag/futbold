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

    @PatchMapping("/{id}/activate")
    public TournamentDto.TournamentResponse activate(@PathVariable Long id) {
        return tournamentService.activate(id);
    }

    @PatchMapping("/{id}/deactivate")
    public TournamentDto.TournamentResponse deactivate(@PathVariable Long id) {
        return tournamentService.deactivate(id);
    }

    // --- Standings ---

    @GetMapping("/{id}/standings")
    public TournamentDto.StandingsResponse getStandings(@PathVariable Long id) {
        return tournamentService.getStandings(id);
    }

    @PostMapping("/{id}/standings")
    @ResponseStatus(HttpStatus.CREATED)
    public TournamentDto.StandingsRowResponse addStanding(
            @PathVariable Long id,
            @RequestBody @Valid TournamentDto.CreateStandingRequest req) {
        return tournamentService.addStanding(id, req);
    }

    @PutMapping("/{id}/standings/{standingId}")
    public TournamentDto.StandingsRowResponse updateStanding(
            @PathVariable Long id,
            @PathVariable Long standingId,
            @RequestBody @Valid TournamentDto.UpdateStandingRequest req) {
        return tournamentService.updateStanding(id, standingId, req);
    }

    @DeleteMapping("/{id}/standings/{standingId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStanding(@PathVariable Long id, @PathVariable Long standingId) {
        tournamentService.deleteStanding(id, standingId);
    }

    // --- Bracket ---

    @GetMapping("/{id}/bracket")
    public TournamentDto.BracketResponse getBracket(@PathVariable Long id) {
        return tournamentService.getBracket(id);
    }

    @PostMapping("/{id}/bracket/external")
    @ResponseStatus(HttpStatus.CREATED)
    public TournamentDto.BracketMatchResponse createExternalMatch(
            @PathVariable Long id,
            @RequestBody @Valid TournamentDto.CreateExternalMatchRequest req) {
        return tournamentService.createExternalMatch(id, req);
    }

    @PutMapping("/{id}/bracket/external/{externalMatchId}")
    public TournamentDto.BracketMatchResponse updateExternalMatch(
            @PathVariable Long id,
            @PathVariable Long externalMatchId,
            @RequestBody @Valid TournamentDto.UpdateExternalMatchRequest req) {
        return tournamentService.updateExternalMatch(id, externalMatchId, req);
    }

    @DeleteMapping("/{id}/bracket/external/{externalMatchId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExternalMatch(@PathVariable Long id, @PathVariable Long externalMatchId) {
        tournamentService.deleteExternalMatch(id, externalMatchId);
    }
}
