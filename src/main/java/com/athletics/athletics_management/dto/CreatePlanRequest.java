package com.athletics.athletics_management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreatePlanRequest(
        @NotNull Long athleteId,
        @NotBlank @Size(max = 150) String title,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate) {
}
