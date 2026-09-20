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
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlayerService {

    private final PlayerRepository playerRepository;
    private final StorageService storageService;

    public PlayerDto.PlayerResponse findById(Long id) {
        return toResponse(findOrThrow(id));
    }

    public List<PlayerDto.PlayerResponse> findAll() {
        return playerRepository.findAllByOrderByJerseyNumberAsc()
            .stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public PlayerDto.PlayerResponse create(PlayerDto.CreatePlayerRequest req) {
        try {
            Player player = Player.builder()
                .name(req.name())
                .jerseyNumber(req.jerseyNumber())
                .positions(parsePositions(req.positions()))
                .active(true)
                .build();
            return toResponse(playerRepository.save(player));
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
            player.setPositions(parsePositions(req.positions()));
            return toResponse(playerRepository.save(player));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Jersey number already in use");
        }
    }

    @Transactional
    public PlayerDto.PlayerResponse deactivate(Long id) {
        Player player = findOrThrow(id);
        player.setActive(false);
        return toResponse(playerRepository.save(player));
    }

    @Transactional
    public PlayerDto.PlayerResponse reactivate(Long id) {
        Player player = findOrThrow(id);
        player.setActive(true);
        return toResponse(playerRepository.save(player));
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

        return toResponse(playerRepository.save(player));
    }

    private Player findOrThrow(Long id) {
        return playerRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
    }

    private Set<Position> parsePositions(Set<String> positionStrings) {
        return positionStrings.stream()
            .map(s -> {
                try {
                    return Position.valueOf(s.toUpperCase());
                } catch (IllegalArgumentException e) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown position: " + s);
                }
            })
            .collect(Collectors.toSet());
    }

    private PlayerDto.PlayerResponse toResponse(Player p) {
        List<String> positionStrings = p.getPositions().stream()
            .sorted()
            .map(Position::name)
            .collect(Collectors.toList());
        return new PlayerDto.PlayerResponse(
            p.getId(), p.getName(), p.getJerseyNumber(),
            positionStrings, p.getPhotoUrl(), p.isActive()
        );
    }
}
