package com.athletics.athletics_management.service;

import com.athletics.athletics_management.dto.DashboardSummaryResponse;
import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.repository.CoachAthleteRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {

    private static final String ACCEPTED = "ACCEPTED";

    private final CoachAthleteRepository coachAthleteRepository;

    public DashboardService(CoachAthleteRepository coachAthleteRepository) {
        this.coachAthleteRepository = coachAthleteRepository;
    }

    // Chỉ đếm dữ liệu của chính người đang đăng nhập
    @Transactional(readOnly = true)
    public DashboardSummaryResponse summaryFor(User user) {
        if (user.getRole() == Role.COACH) {
            long athletes = coachAthleteRepository.countByCoachAndStatus(user, ACCEPTED);
            return new DashboardSummaryResponse("COACH", athletes);
        }

        long coaches = coachAthleteRepository.countByAthleteAndStatus(user, ACCEPTED);
        return new DashboardSummaryResponse("ATHLETE", coaches);
    }
}
