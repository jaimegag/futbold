package com.futbold.player;

import jakarta.validation.constraints.*;
import java.util.List;
import java.util.Set;

public class PlayerDto {

    // Response DTO
    public record PlayerResponse(
        Long id,
        String name,
        Integer jerseyNumber,
        List<String> positions,
        String photoUrl,
        boolean active
    ) {}

    // Create request
    public record CreatePlayerRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100, message = "Name must be 2-100 characters")
        String name,

        @NotNull(message = "Jersey number is required")
        @Min(value = 1, message = "Jersey number must be at least 1")
        @Max(value = 99, message = "Jersey number must be at most 99")
        Integer jerseyNumber,

        @NotEmpty(message = "At least one position is required")
        @Size(max = 10, message = "Maximum 10 positions")
        Set<String> positions
    ) {}

    // Update request (same fields, all optional conceptually but reuse same record)
    public record UpdatePlayerRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100)
        String name,

        @NotNull(message = "Jersey number is required")
        @Min(1) @Max(99)
        Integer jerseyNumber,

        @NotEmpty(message = "At least one position is required")
        Set<String> positions
    ) {}
}
