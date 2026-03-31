package com.futbold.player;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/players")
@RequiredArgsConstructor
public class PlayerController {

    private final PlayerService playerService;

    @GetMapping
    public List<PlayerDto.PlayerResponse> getAll() {
        return playerService.findAll();
    }

    @GetMapping("/{id}")
    public PlayerDto.PlayerResponse getById(@PathVariable Long id) {
        return playerService.findById(id);
    }

    @PostMapping
    public ResponseEntity<PlayerDto.PlayerResponse> create(
            @Valid @RequestBody PlayerDto.CreatePlayerRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(playerService.create(req));
    }

    @PutMapping("/{id}")
    public PlayerDto.PlayerResponse update(
            @PathVariable Long id,
            @Valid @RequestBody PlayerDto.UpdatePlayerRequest req) {
        return playerService.update(id, req);
    }

    @PatchMapping("/{id}/deactivate")
    public PlayerDto.PlayerResponse deactivate(@PathVariable Long id) {
        return playerService.deactivate(id);
    }

    @PatchMapping("/{id}/reactivate")
    public PlayerDto.PlayerResponse reactivate(@PathVariable Long id) {
        return playerService.reactivate(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        playerService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/photo")
    public PlayerDto.PlayerResponse uploadPhoto(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        return playerService.uploadPhoto(id, file);
    }
}
