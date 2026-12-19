package com.athletics.athletics_management.service;

import com.athletics.athletics_management.dto.CreatePlanRequest;
import com.athletics.athletics_management.dto.CreateSessionRequest;
import com.athletics.athletics_management.dto.PlanResponse;
import com.athletics.athletics_management.dto.SessionResponse;
import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.SessionStatus;
import com.athletics.athletics_management.entity.TrainingPlan;
import com.athletics.athletics_management.entity.TrainingSession;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.exception.ResourceNotFoundException;
import com.athletics.athletics_management.repository.CoachAthleteRepository;
import com.athletics.athletics_management.repository.TrainingPlanRepository;
import com.athletics.athletics_management.repository.TrainingSessionRepository;
import com.athletics.athletics_management.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Kế hoạch tập luyện và buổi tập. Chống IDOR: người ngoài kế hoạch luôn nhận 404.
@Service
public class TrainingService {

    private final TrainingPlanRepository planRepository;
    private final TrainingSessionRepository sessionRepository;
    private final CoachAthleteRepository coachAthleteRepository;
    private final UserRepository userRepository;

    public TrainingService(
            TrainingPlanRepository planRepository,
            TrainingSessionRepository sessionRepository,
            CoachAthleteRepository coachAthleteRepository,
            UserRepository userRepository) {
        this.planRepository = planRepository;
        this.sessionRepository = sessionRepository;
        this.coachAthleteRepository = coachAthleteRepository;
        this.userRepository = userRepository;
    }

    // HLV thấy kế hoạch mình lập, VĐV thấy kế hoạch dành cho mình
    @Transactional(readOnly = true)
    public List<PlanResponse> listPlansFor(String username) {
        User user = getUserByUsername(username);

        List<TrainingPlan> plans = user.getRole() == Role.COACH
                ? planRepository.findByCoachOrderByStartDateDesc(user)
                : planRepository.findByAthleteOrderByStartDateDesc(user);

        return plans.stream()
                .map(plan -> PlanResponse.from(plan, sessionsOf(plan)))
                .toList();
    }

    @Transactional
    public PlanResponse createPlan(String coachUsername, CreatePlanRequest request) {
        User coach = getUserByUsername(coachUsername);
        requireRole(coach, Role.COACH);

        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException(
                    "Ngày kết thúc không được trước ngày bắt đầu.");
        }

        User athlete = userRepository.findById(request.athleteId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy VĐV."));

        requireRole(athlete, Role.ATHLETE);

        // Chỉ lập kế hoạch cho VĐV đã được chấp nhận liên kết
        if (!coachAthleteRepository.existsByCoachAndAthleteAndStatus(coach, athlete, "ACCEPTED")) {
            throw new IllegalArgumentException(
                    "Chỉ có thể lập kế hoạch cho VĐV đã liên kết với bạn.");
        }

        TrainingPlan plan = new TrainingPlan();
        plan.setCoach(coach);
        plan.setAthlete(athlete);
        plan.setTitle(request.title().trim());
        plan.setStartDate(request.startDate());
        plan.setEndDate(request.endDate());
        planRepository.save(plan);

        return PlanResponse.from(plan, List.of());
    }

    @Transactional(readOnly = true)
    public PlanResponse getPlan(String username, Long planId) {
        User user = getUserByUsername(username);
        TrainingPlan plan = findPlanForParticipant(user, planId);

        return PlanResponse.from(plan, sessionsOf(plan));
    }

    @Transactional
    public SessionResponse addSession(
            String coachUsername, Long planId, CreateSessionRequest request) {

        User coach = getUserByUsername(coachUsername);
        TrainingPlan plan = findPlanForParticipant(coach, planId);

        if (!plan.getCoach().getId().equals(coach.getId())) {
            throw new IllegalArgumentException(
                    "Chỉ HLV của kế hoạch mới được thêm buổi tập.");
        }

        if (request.sessionDate().isBefore(plan.getStartDate())
                || request.sessionDate().isAfter(plan.getEndDate())) {
            throw new IllegalArgumentException(
                    "Ngày buổi tập phải nằm trong thời gian của kế hoạch.");
        }

        TrainingSession session = new TrainingSession();
        session.setPlan(plan);
        session.setSessionDate(request.sessionDate());
        session.setTitle(request.title().trim());
        session.setContent(request.content());
        session.setTargetDistanceMeters(request.targetDistanceMeters());
        session.setStatus(SessionStatus.PLANNED);
        sessionRepository.save(session);

        return SessionResponse.from(session);
    }

    // Chỉ VĐV của kế hoạch mới được đánh dấu hoàn thành hoặc bỏ buổi tập
    @Transactional
    public void updateSessionStatus(String username, Long sessionId, SessionStatus status) {
        User user = getUserByUsername(username);

        TrainingSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy buổi tập."));

        TrainingPlan plan = session.getPlan();
        assertParticipant(user, plan);

        if (!plan.getAthlete().getId().equals(user.getId())) {
            throw new IllegalArgumentException(
                    "Chỉ VĐV của kế hoạch mới được cập nhật trạng thái buổi tập.");
        }

        session.setStatus(status);
        sessionRepository.save(session);
    }

    private List<SessionResponse> sessionsOf(TrainingPlan plan) {
        return sessionRepository.findByPlanOrderBySessionDateAsc(plan).stream()
                .map(SessionResponse::from)
                .toList();
    }

    private TrainingPlan findPlanForParticipant(User user, Long planId) {
        TrainingPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy kế hoạch."));

        assertParticipant(user, plan);
        return plan;
    }

    // Không phải HLV hoặc VĐV của kế hoạch thì trả 404 để không tiết lộ kế hoạch có tồn tại
    private void assertParticipant(User user, TrainingPlan plan) {
        boolean isParticipant = plan.getCoach().getId().equals(user.getId())
                || plan.getAthlete().getId().equals(user.getId());

        if (!isParticipant) {
            throw new ResourceNotFoundException("Không tìm thấy kế hoạch.");
        }
    }

    private User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));
    }

    private void requireRole(User user, Role expectedRole) {
        if (user.getRole() != expectedRole) {
            throw new IllegalArgumentException(
                    "Bạn không có quyền thực hiện thao tác này.");
        }
    }
}
