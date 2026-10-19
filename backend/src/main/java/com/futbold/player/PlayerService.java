package com.futbold.player;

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
        return toResponse(player, loadLastAppeared());
    }

    // One snapshot for the player list and the aggregate rows; two queries total, never one per player.
    @Transactional(readOnly = true)
    public List<PlayerDto.PlayerResponse> findAll() {
        Map<Long, LocalDate> lastAppeared = loadLastAppeared();
        return playerRepository.findAllByOrderByJerseyNumberAsc()
            .stream()
            .map(p -> toResponse(p, lastAppeared))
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
            return toResponse(playerRepository.save(player), loadLastAppeared());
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
            return toResponse(playerRepository.save(player), loadLastAppeared());
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Jersey number already in use");
        }
    }

    @Transactional
    public PlayerDto.PlayerResponse deactivate(Long id) {
        Player player = findOrThrow(id);
        player.setActive(false);
        return toResponse(playerRepository.save(player), loadLastAppeared());
    }

    @Transactional
    public PlayerDto.PlayerResponse reactivate(Long id) {
        Player player = findOrThrow(id);
        player.setActive(true);
        return toResponse(playerRepository.save(player), loadLastAppeared());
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

        return toResponse(playerRepository.save(player), loadLastAppeared());
    }

    private Player findOrThrow(Long id) {
        return playerRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
    }

    private Map<Long, LocalDate> loadLastAppeared() {
        Map<Long, LocalDate> byPlayer = new HashMap<>();
        for (Object[] row : playerRepository.findLastAppearedDates()) {
            byPlayer.put((Long) row[0], (LocalDate) row[1]);
        }
        return byPlayer;
    }

    private PlayerDto.PlayerResponse toResponse(Player p, Map<Long, LocalDate> lastAppeared) {
        return new PlayerDto.PlayerResponse(
            p.getId(), p.getName(), p.getJerseyNumber(), p.getPhotoUrl(), p.isActive(),
            lastAppeared.get(p.getId())
        );
    }
}
