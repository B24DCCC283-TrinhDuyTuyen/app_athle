package com.athletics.athletics_management.service;

import com.athletics.athletics_management.dto.CreatePlanRequest;
import com.athletics.athletics_management.dto.CreateSessionRequest;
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

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Kiểm tra quy tắc phân quyền của kế hoạch tập: người ngoài nhận 404, sai vai trò nhận 400
class TrainingServiceTest {

    private TrainingPlanRepository planRepository;
    private TrainingSessionRepository sessionRepository;
    private CoachAthleteRepository coachAthleteRepository;
    private UserRepository userRepository;
    private TrainingService service;

    private User coach;
    private User athlete;
    private User outsider;
    private TrainingPlan plan;
    private TrainingSession session;

    @BeforeEach
    void setUp() {
        planRepository = mock(TrainingPlanRepository.class);
        sessionRepository = mock(TrainingSessionRepository.class);
        coachAthleteRepository = mock(CoachAthleteRepository.class);
        userRepository = mock(UserRepository.class);
        service = new TrainingService(planRepository, sessionRepository, coachAthleteRepository, userRepository);

        coach = user(1L, "coach", Role.COACH);
        athlete = user(2L, "athlete", Role.ATHLETE);
        outsider = user(3L, "outsider", Role.ATHLETE);

        plan = new TrainingPlan();
        ReflectionTestUtils.setField(plan, "id", 10L);
        plan.setCoach(coach);
        plan.setAthlete(athlete);
        plan.setTitle("Giai đoạn 1");
        plan.setStartDate(LocalDate.of(2027, 1, 1));
        plan.setEndDate(LocalDate.of(2027, 1, 31));

        session = new TrainingSession();
        ReflectionTestUtils.setField(session, "id", 20L);
        session.setPlan(plan);
        session.setSessionDate(LocalDate.of(2027, 1, 5));
        session.setTitle("Chạy nền");
        session.setStatus(SessionStatus.PLANNED);

        when(planRepository.findById(10L)).thenReturn(Optional.of(plan));
        when(sessionRepository.findById(20L)).thenReturn(Optional.of(session));
    }

    @Test
    void outsiderCannotViewPlan() {
        when(userRepository.findByUsername("outsider")).thenReturn(Optional.of(outsider));

        assertThatExceptionOfType(ResourceNotFoundException.class)
                .isThrownBy(() -> service.getPlan("outsider", 10L));
    }

    @Test
    void athleteOfPlanCannotAddSession() {
        when(userRepository.findByUsername("athlete")).thenReturn(Optional.of(athlete));

        assertThatThrownBy(() -> service.addSession("athlete", 10L, sessionRequest()))
                .isExactlyInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void coachCanAddSessionInsidePlanRange() {
        when(userRepository.findByUsername("coach")).thenReturn(Optional.of(coach));

        assertThatCode(() -> service.addSession("coach", 10L, sessionRequest())).doesNotThrowAnyException();
        verify(sessionRepository).save(any(TrainingSession.class));
    }

    @Test
    void sessionOutsidePlanRangeIsRejected() {
        when(userRepository.findByUsername("coach")).thenReturn(Optional.of(coach));
        CreateSessionRequest outside = new CreateSessionRequest(
                LocalDate.of(2027, 3, 1), "Quá xa", null, null);

        assertThatThrownBy(() -> service.addSession("coach", 10L, outside))
                .isExactlyInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void coachCannotUpdateSessionStatus() {
        when(userRepository.findByUsername("coach")).thenReturn(Optional.of(coach));

        assertThatThrownBy(() -> service.updateSessionStatus("coach", 20L, SessionStatus.DONE))
                .isExactlyInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void outsiderCannotUpdateSessionStatus() {
        when(userRepository.findByUsername("outsider")).thenReturn(Optional.of(outsider));

        assertThatExceptionOfType(ResourceNotFoundException.class)
                .isThrownBy(() -> service.updateSessionStatus("outsider", 20L, SessionStatus.DONE));
    }

    @Test
    void athleteOfPlanCanMarkSessionDone() {
        when(userRepository.findByUsername("athlete")).thenReturn(Optional.of(athlete));

        service.updateSessionStatus("athlete", 20L, SessionStatus.DONE);

        verify(sessionRepository).save(session);
    }

    @Test
    void coachCannotCreatePlanWithoutAcceptedLink() {
        when(userRepository.findByUsername("coach")).thenReturn(Optional.of(coach));
        when(userRepository.findById(2L)).thenReturn(Optional.of(athlete));
        when(coachAthleteRepository.existsByCoachAndAthleteAndStatus(coach, athlete, "ACCEPTED"))
                .thenReturn(false);

        CreatePlanRequest request = new CreatePlanRequest(2L, "Kế hoạch mới",
                LocalDate.of(2027, 2, 1), LocalDate.of(2027, 2, 28));

        assertThatThrownBy(() -> service.createPlan("coach", request))
                .isExactlyInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void planEndingBeforeStartIsRejected() {
        when(userRepository.findByUsername("coach")).thenReturn(Optional.of(coach));

        CreatePlanRequest request = new CreatePlanRequest(2L, "Sai ngày",
                LocalDate.of(2027, 2, 28), LocalDate.of(2027, 2, 1));

        assertThatThrownBy(() -> service.createPlan("coach", request))
                .isExactlyInstanceOf(IllegalArgumentException.class);
    }

    private CreateSessionRequest sessionRequest() {
        return new CreateSessionRequest(LocalDate.of(2027, 1, 10), "Buổi tập", null, null);
    }

    private User user(long id, String username, Role role) {
        User user = new User();
        ReflectionTestUtils.setField(user, "id", id);
        user.setUsername(username);
        user.setRole(role);
        user.setEnabled(true);
        return user;
    }
}
