package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.SessionStatus;
import com.athletics.athletics_management.entity.TrainingSession;

import java.time.LocalDate;

public record SessionResponse(
        Long id,
        LocalDate sessionDate,
        String title,
        String content,
        Integer targetDistanceMeters,
        SessionStatus status) {

    public static SessionResponse from(TrainingSession session) {
        return new SessionResponse(
                session.getId(),
                session.getSessionDate(),
                session.getTitle(),
                session.getContent(),
                session.getTargetDistanceMeters(),
                session.getStatus());
    }
}
