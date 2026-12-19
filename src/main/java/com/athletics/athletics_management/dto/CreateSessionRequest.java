package com.athletics.athletics_management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateSessionRequest(
        @NotNull LocalDate sessionDate,
        @NotBlank @Size(max = 150) String title,
        @Size(max = 1000) String content,
        @Positive Integer targetDistanceMeters) {
}
