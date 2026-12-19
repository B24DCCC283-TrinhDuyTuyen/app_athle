package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.PerformanceRecord;
import com.athletics.athletics_management.entity.RaceEvent;
import com.athletics.athletics_management.entity.RecordKind;

import java.time.LocalDate;

public record RecordResponse(
        Long id,
        RaceEvent event,
        String eventLabel,
        long timeMillis,
        LocalDate recordedDate,
        RecordKind kind,
        String note) {

    public static RecordResponse from(PerformanceRecord record) {
        return new RecordResponse(
                record.getId(),
                record.getEvent(),
                record.getEvent().getLabel(),
                record.getTimeMillis(),
                record.getRecordedDate(),
                record.getKind(),
                record.getNote());
    }
}
