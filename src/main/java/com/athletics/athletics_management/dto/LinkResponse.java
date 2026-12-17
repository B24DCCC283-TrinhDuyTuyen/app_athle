package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.CoachAthlete;

import java.time.LocalDateTime;

// Thông tin một liên kết gửi ra API. Không chứa mật khẩu hay email.
public record LinkResponse(
        Long id,
        String status,
        String initiatedBy,
        Long coachId,
        String coachName,
        Long athleteId,
        String athleteName,
        LocalDateTime requestedAt,
        LocalDateTime respondedAt) {

    public static LinkResponse from(CoachAthlete link) {
        return new LinkResponse(
                link.getId(),
                link.getStatus(),
                link.effectiveInitiator().name(),
                link.getCoach().getId(),
                link.getCoach().getFullName(),
                link.getAthlete().getId(),
                link.getAthlete().getFullName(),
                link.getRequestedAt(),
                link.getRespondedAt());
    }
}
