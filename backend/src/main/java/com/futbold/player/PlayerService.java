package com.futbold.player;

import com.futbold.stats.StatsDto;
import com.futbold.storage.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlayerService {

    private final PlayerRepository playerRepository;
    private final StorageService storageService;

    @Transactional(readOnly = true)
    public PlayerDto.PlayerResponse findById(Long id) {
        Player player = findOrThrow(id);
        return toResponse(player, loadActivity());
    }

    // One transaction for the player list and the aggregate rows: a fixed number of statements, never
    // one per player. READ COMMITTED gives each statement its own snapshot, which is fine for one manager.
    @Transactional(readOnly = true)
    public List<PlayerDto.PlayerResponse> findAll() {
        PlayerActivity activity = loadActivity();
        return playerRepository.findAllByOrderByJerseyNumberAsc()
            .stream()
            .map(p -> toResponse(p, activity))
            .collect(Collectors.toList());
    }

    @Transactional
    public PlayerDto.PlayerResponse create(PlayerDto.CreatePlayerRequest req) {
        try {
            Player player = Player.builder()
                .name(req.name())
                .jerseyNumber(req.jerseyNumber())
                .active(true)
                .build();
            return toResponse(playerRepository.save(player), NO_ACTIVITY);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Jersey number already in use");
        }
    }

    @Transactional
    public PlayerDto.PlayerResponse update(Long id, PlayerDto.UpdatePlayerRequest req) {
        Player player = findOrThrow(id);
        try {
            player.setName(req.name());
            player.setJerseyNumber(req.jerseyNumber());
            return toResponse(playerRepository.save(player), loadActivity());
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Jersey number already in use");
        }
    }

    @Transactional
    public PlayerDto.PlayerResponse deactivate(Long id) {
        Player player = findOrThrow(id);
        player.setActive(false);
        return toResponse(playerRepository.save(player), loadActivity());
    }

    @Transactional
    public PlayerDto.PlayerResponse reactivate(Long id) {
        Player player = findOrThrow(id);
        player.setActive(true);
        return toResponse(playerRepository.save(player), loadActivity());
    }

    @Transactional
    public void delete(Long id) {
        findOrThrow(id); // 404 if not found
        playerRepository.deleteById(id);
    }

    @Transactional
    public PlayerDto.PlayerResponse uploadPhoto(Long id, MultipartFile file) {
        Player player = findOrThrow(id);

        // Validate content type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File must be an image");
        }
        // Validate size (5MB — also enforced by Spring multipart config)
        if (file.getSize() > 5L * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image must be under 5MB");
        }

        // Generate UUID filename — never use original filename (path traversal prevention)
        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
        if (extension == null) extension = "jpg";
        String filename = id + "_" + UUID.randomUUID() + "." + extension;

        try {
            String photoUrl = storageService.store(filename, file.getInputStream(),
                file.getSize(), contentType);
            player.setPhotoUrl(photoUrl);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read uploaded file");
        }

        return toResponse(playerRepository.save(player), loadActivity());
    }

    private Player findOrThrow(Long id) {
        return playerRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
    }

    /**
     * Whole-team attendance facts, each keyed by player id; an absent id reads as null (D-05/D-11),
     * except lastSeasonPositionMinutes, where an absent id reads as an empty list (D-127-06).
     */
    private record PlayerActivity(
        Map<Long, LocalDate> lastAppeared,
        Map<Long, String> joinedSeason,
        Map<Long, List<StatsDto.PositionMinuteResponse>> lastSeasonPositionMinutes) {}

    // A player inserted by create has no stats or squads yet, so its activity is empty by construction.
    // Running the whole-team aggregates only to read a key that cannot exist misled readers (124 IN-02,
    // D-128-05).
    private static final PlayerActivity NO_ACTIVITY =
        new PlayerActivity(Map.of(), Map.of(), Map.of());

    private PlayerActivity loadActivity() {
        Map<Long, LocalDate> lastAppeared = new HashMap<>();
        for (Object[] row : playerRepository.findLastAppearedDates()) {
            lastAppeared.put((Long) row[0], (LocalDate) row[1]);
        }
        Map<Long, String> joinedSeason = new HashMap<>();
        for (Object[] row : playerRepository.findJoinedSeasons()) {
            joinedSeason.put((Long) row[0], (String) row[1]);
        }
        Map<Long, List<StatsDto.PositionMinuteResponse>> lastSeasonPositionMinutes =
            pickLastSeasonPositionMinutes(playerRepository.findSeasonPositionMinutes());
        return new PlayerActivity(lastAppeared, joinedSeason, lastSeasonPositionMinutes);
    }

    /**
     * Reduces per-season rows [playerId, season or null, position, Long minutes] to each player's
     * per-position minutes in his own last season (D-127-01: lexical MAX of the non-null seasons,
     * the mirror of Joined's MIN). The rows already sum across tournaments sharing a season string
     * (D-127-02), and keep the query's order: minutes descending. Null-season rows are skipped for a
     * player who has a real season (D-127-03); a player whose rows are all null-season keeps all of
     * them, one row per position, his all-time minutes (D-127-04). The result never decides on
     * minutes_played (D-127-05).
     */
    private static Map<Long, List<StatsDto.PositionMinuteResponse>> pickLastSeasonPositionMinutes(
            List<Object[]> rows) {
        Map<Long, String> lastSeason = new HashMap<>();
        for (Object[] row : rows) {
            String season = (String) row[1];
            if (season != null) {
                lastSeason.merge((Long) row[0], season, (a, b) -> a.compareTo(b) >= 0 ? a : b);
            }
        }
        Map<Long, List<StatsDto.PositionMinuteResponse>> result = new HashMap<>();
        for (Object[] row : rows) {
            Long playerId = (Long) row[0];
            String season = (String) row[1];
            String chosen = lastSeason.get(playerId);
            // chosen == null: every row of this player is null-season, so keep them all (D-127-04).
            if (chosen != null && !chosen.equals(season)) {
                continue;
            }
            long minutes = (Long) row[3];
            result.computeIfAbsent(playerId, k -> new ArrayList<>())
                .add(new StatsDto.PositionMinuteResponse((String) row[2], (int) minutes));
        }
        return result;
    }

    private PlayerDto.PlayerResponse toResponse(Player p, PlayerActivity activity) {
        return new PlayerDto.PlayerResponse(
            p.getId(), p.getName(), p.getJerseyNumber(), p.getPhotoUrl(), p.isActive(),
            activity.lastAppeared().get(p.getId()), activity.joinedSeason().get(p.getId()),
            activity.lastSeasonPositionMinutes().getOrDefault(p.getId(), List.of())
        );
    }
}
