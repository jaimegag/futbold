package com.futbold.tournament;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class TournamentDto {

    public record TournamentResponse(
        Long id,
        String name,
        String format,
        String season,
        LocalDate startDate,
        LocalDate endDate
    ) {}

    public record CreateTournamentRequest(
        @NotBlank(message = "Name is required") @Size(max = 200) String name,
        @NotBlank(message = "Format is required") String format,
        String season,
        LocalDate startDate,
        LocalDate endDate
    ) {}

    public record UpdateTournamentRequest(
        @NotBlank(message = "Name is required") @Size(max = 200) String name,
        @NotBlank(message = "Format is required") String format,
        String season,
        LocalDate startDate,
        LocalDate endDate
    ) {}
}
