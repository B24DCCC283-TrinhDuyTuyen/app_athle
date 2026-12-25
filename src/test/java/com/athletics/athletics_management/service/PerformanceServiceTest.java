package com.athletics.athletics_management.service;

import com.athletics.athletics_management.dto.CreateRecordRequest;
import com.athletics.athletics_management.dto.PbResponse;
import com.athletics.athletics_management.entity.PerformanceRecord;
import com.athletics.athletics_management.entity.RaceEvent;
import com.athletics.athletics_management.entity.RecordKind;
import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.exception.ResourceNotFoundException;
import com.athletics.athletics_management.repository.CoachAthleteRepository;
import com.athletics.athletics_management.repository.PerformanceRecordRepository;
import com.athletics.athletics_management.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Kiểm tra ai được ghi thành tích và cách tính kỷ lục cá nhân
class PerformanceServiceTest {

    private PerformanceRecordRepository recordRepository;
    private CoachAthleteRepository coachAthleteRepository;
    private UserRepository userRepository;
    private PerformanceService service;

    private User coach;
    private User athlete;

    @BeforeEach
    void setUp() {
        recordRepository = mock(PerformanceRecordRepository.class);
        coachAthleteRepository = mock(CoachAthleteRepository.class);
        userRepository = mock(UserRepository.class);
        service = new PerformanceService(recordRepository, coachAthleteRepository, userRepository);

        coach = user(1L, "coach", Role.COACH);
        athlete = user(2L, "athlete", Role.ATHLETE);

        when(userRepository.findByUsername("coach")).thenReturn(Optional.of(coach));
        when(userRepository.findByUsername("athlete")).thenReturn(Optional.of(athlete));
    }

    @Test
    void athleteWithCoachCannotSelfRecord() {
        when(coachAthleteRepository.countByAthleteAndStatus(athlete, "ACCEPTED")).thenReturn(1L);

        assertThatThrownBy(() -> service.createSelfRecord("athlete", request()))
                .isExactlyInstanceOf(IllegalArgumentException.class);
        verify(recordRepository, never()).save(any(PerformanceRecord.class));
    }

    @Test
    void athleteWithoutCoachCanSelfRecord() {
        when(coachAthleteRepository.countByAthleteAndStatus(athlete, "ACCEPTED")).thenReturn(0L);

        service.createSelfRecord("athlete", request());

        verify(recordRepository).save(any(PerformanceRecord.class));
    }

    @Test
    void coachCannotRecordForUnlinkedAthlete() {
        when(userRepository.findById(2L)).thenReturn(Optional.of(athlete));
        when(coachAthleteRepository.existsByCoachAndAthleteAndStatus(coach, athlete, "ACCEPTED"))
                .thenReturn(false);

        assertThatExceptionOfType(ResourceNotFoundException.class)
                .isThrownBy(() -> service.createRecordForAthlete("coach", 2L, request()));
        verify(recordRepository, never()).save(any(PerformanceRecord.class));
    }

    @Test
    void coachRecordsForLinkedAthlete() {
        when(userRepository.findById(2L)).thenReturn(Optional.of(athlete));
        when(coachAthleteRepository.existsByCoachAndAthleteAndStatus(coach, athlete, "ACCEPTED"))
                .thenReturn(true);

        service.createRecordForAthlete("coach", 2L, request());

        verify(recordRepository).save(any(PerformanceRecord.class));
    }

    @Test
    void athleteCannotUseCoachRecordEndpoint() {
        assertThatThrownBy(() -> service.createRecordForAthlete("athlete", 2L, request()))
                .isExactlyInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void personalBestIsFastestCompetitionTimePerEvent() {
        // Repository trả về danh sách đã sắp xếp tăng dần theo thời gian
        List<PerformanceRecord> sorted = List.of(
                record(RaceEvent.M100, 11_000L),
                record(RaceEvent.M100, 12_000L),
                record(RaceEvent.M200, 25_000L));
        when(recordRepository.findByAthleteAndKindOrderByTimeMillisAsc(athlete, RecordKind.COMPETITION))
                .thenReturn(sorted);

        List<PbResponse> pbs = service.myPersonalBests("athlete");

        assertThat(pbs).hasSize(2);
        assertThat(pbs.get(0).event()).isEqualTo(RaceEvent.M100);
        assertThat(pbs.get(0).timeMillis()).isEqualTo(11_000L);
        assertThat(pbs.get(1).event()).isEqualTo(RaceEvent.M200);
    }

    private CreateRecordRequest request() {
        return new CreateRecordRequest(RaceEvent.M100, 12_000L, LocalDate.of(2026, 12, 25),
                RecordKind.TRAINING, null);
    }

    private PerformanceRecord record(RaceEvent event, long timeMillis) {
        PerformanceRecord record = new PerformanceRecord();
        record.setAthlete(athlete);
        record.setEvent(event);
        record.setTimeMillis(timeMillis);
        record.setRecordedDate(LocalDate.of(2026, 12, 1));
        record.setKind(RecordKind.COMPETITION);
        return record;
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
