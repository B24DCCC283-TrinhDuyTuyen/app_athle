package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.PerformanceRecord;
import com.athletics.athletics_management.entity.RaceEvent;

import java.time.LocalDate;

// Kỷ lục cá nhân của một nội dung: thời gian nhanh nhất trong các thành tích thi đấu
public record PbResponse(
        RaceEvent event,
        String eventLabel,
        long timeMillis,
        LocalDate recordedDate) {

    public static PbResponse from(PerformanceRecord record) {
        return new PbResponse(
                record.getEvent(),
                record.getEvent().getLabel(),
                record.getTimeMillis(),
                record.getRecordedDate());
    }
}
