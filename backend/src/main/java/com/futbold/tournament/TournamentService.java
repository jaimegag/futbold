package com.futbold.tournament;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TournamentService {

    private final TournamentRepository tournamentRepository;

    public List<TournamentDto.TournamentResponse> findAll() {
        return tournamentRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    public TournamentDto.TournamentResponse findById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public TournamentDto.TournamentResponse create(TournamentDto.CreateTournamentRequest req) {
        TournamentFormat format = parseFormat(req.format());
        Tournament tournament = Tournament.builder()
            .name(req.name())
            .format(format)
            .season(req.season())
            .startDate(req.startDate())
            .endDate(req.endDate())
            .build();
        return toResponse(tournamentRepository.save(tournament));
    }

    @Transactional
    public TournamentDto.TournamentResponse update(Long id, TournamentDto.UpdateTournamentRequest req) {
        Tournament tournament = findOrThrow(id);
        TournamentFormat format = parseFormat(req.format());
        tournament.setName(req.name());
        tournament.setFormat(format);
        tournament.setSeason(req.season());
        tournament.setStartDate(req.startDate());
        tournament.setEndDate(req.endDate());
        return toResponse(tournamentRepository.save(tournament));
    }

    @Transactional
    public void delete(Long id) {
        findOrThrow(id);
        tournamentRepository.deleteById(id);
    }

    private Tournament findOrThrow(Long id) {
        return tournamentRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found"));
    }

    private TournamentFormat parseFormat(String format) {
        try {
            return TournamentFormat.valueOf(format.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid format: " + format);
        }
    }

    private TournamentDto.TournamentResponse toResponse(Tournament t) {
        return new TournamentDto.TournamentResponse(
            t.getId(),
            t.getName(),
            t.getFormat().name(),
            t.getSeason(),
            t.getStartDate(),
            t.getEndDate()
        );
    }
}
