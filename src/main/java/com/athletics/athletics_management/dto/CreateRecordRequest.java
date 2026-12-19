package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.RaceEvent;
import com.athletics.athletics_management.entity.RecordKind;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateRecordRequest(
        @NotNull RaceEvent event,
        @NotNull @Positive Long timeMillis,
        @NotNull LocalDate recordedDate,
        @NotNull RecordKind kind,
        @Size(max = 255) String note) {
}
