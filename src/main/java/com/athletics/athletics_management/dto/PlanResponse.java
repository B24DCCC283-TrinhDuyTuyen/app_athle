package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.TrainingPlan;

import java.time.LocalDate;
import java.util.List;

// Dùng cho cả danh sách (sessions có thể rỗng nếu gọi from với list rỗng) và chi tiết kế hoạch
public record PlanResponse(
        Long id,
        String title,
        LocalDate startDate,
        LocalDate endDate,
        Long coachId,
        String coachName,
        Long athleteId,
        String athleteName,
        List<SessionResponse> sessions) {

    public static PlanResponse from(TrainingPlan plan, List<SessionResponse> sessions) {
        return new PlanResponse(
                plan.getId(),
                plan.getTitle(),
                plan.getStartDate(),
                plan.getEndDate(),
                plan.getCoach().getId(),
                plan.getCoach().getFullName(),
                plan.getAthlete().getId(),
                plan.getAthlete().getFullName(),
                sessions);
    }
}
