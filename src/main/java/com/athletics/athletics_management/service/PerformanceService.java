package com.athletics.athletics_management.service;

import com.athletics.athletics_management.dto.CreateRecordRequest;
import com.athletics.athletics_management.dto.PbResponse;
import com.athletics.athletics_management.dto.RecordResponse;
import com.athletics.athletics_management.entity.PerformanceRecord;
import com.athletics.athletics_management.entity.RaceEvent;
import com.athletics.athletics_management.entity.RecordKind;
import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.exception.ResourceNotFoundException;
import com.athletics.athletics_management.repository.CoachAthleteRepository;
import com.athletics.athletics_management.repository.PerformanceRecordRepository;
import com.athletics.athletics_management.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class PerformanceService {

    private final PerformanceRecordRepository recordRepository;
    private final CoachAthleteRepository coachAthleteRepository;
    private final UserRepository userRepository;

    public PerformanceService(
            PerformanceRecordRepository recordRepository,
            CoachAthleteRepository coachAthleteRepository,
            UserRepository userRepository) {
        this.recordRepository = recordRepository;
        this.coachAthleteRepository = coachAthleteRepository;
        this.userRepository = userRepository;
    }

    // VĐV chưa có HLV nào (tự tập) tự ghi thành tích của mình.
    // Nếu đã có HLV theo dõi thì HLV ghi, VĐV không được tự ghi.
    @Transactional
    public RecordResponse createSelfRecord(String athleteUsername, CreateRecordRequest request) {
        User athlete = getUserByUsername(athleteUsername);
        requireRole(athlete, Role.ATHLETE);

        if (coachAthleteRepository.countByAthleteAndStatus(athlete, "ACCEPTED") > 0) {
            throw new IllegalArgumentException(
                    "Bạn đang có HLV theo dõi nên thành tích sẽ do HLV ghi lại.");
        }

        return saveRecord(athlete, request);
    }

    // HLV ghi thành tích cho VĐV đã được chấp nhận liên kết
    @Transactional
    public RecordResponse createRecordForAthlete(
            String coachUsername, Long athleteId, CreateRecordRequest request) {

        User athlete = loadLinkedAthlete(coachUsername, athleteId);
        return saveRecord(athlete, request);
    }

    private RecordResponse saveRecord(User athlete, CreateRecordRequest request) {
        PerformanceRecord record = new PerformanceRecord();
        record.setAthlete(athlete);
        record.setEvent(request.event());
        record.setTimeMillis(request.timeMillis());
        record.setRecordedDate(request.recordedDate());
        record.setKind(request.kind());
        record.setNote(request.note() == null ? null : request.note().trim());
        recordRepository.save(record);

        return RecordResponse.from(record);
    }

    @Transactional(readOnly = true)
    public List<RecordResponse> listMyRecords(String username) {
        User athlete = getUserByUsername(username);
        requireRole(athlete, Role.ATHLETE);

        return recordRepository.findByAthleteOrderByRecordedDateDesc(athlete).stream()
                .map(RecordResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PbResponse> myPersonalBests(String username) {
        User athlete = getUserByUsername(username);
        requireRole(athlete, Role.ATHLETE);

        return personalBests(athlete);
    }

    // HLV chỉ xem được thành tích của VĐV đã liên kết với mình
    @Transactional(readOnly = true)
    public List<RecordResponse> listAthleteRecords(String coachUsername, Long athleteId) {
        User athlete = loadLinkedAthlete(coachUsername, athleteId);

        return recordRepository.findByAthleteOrderByRecordedDateDesc(athlete).stream()
                .map(RecordResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PbResponse> athletePersonalBests(String coachUsername, Long athleteId) {
        User athlete = loadLinkedAthlete(coachUsername, athleteId);

        return personalBests(athlete);
    }

    // Kỷ lục cá nhân: với mỗi nội dung, lấy thành tích thi đấu nhanh nhất.
    // Danh sách được sắp theo thời gian tăng dần, nên lần gặp đầu tiên của mỗi nội dung là kỷ lục.
    private List<PbResponse> personalBests(User athlete) {
        Map<RaceEvent, PbResponse> best = new EnumMap<>(RaceEvent.class);

        for (PerformanceRecord record : recordRepository
                .findByAthleteAndKindOrderByTimeMillisAsc(athlete, RecordKind.COMPETITION)) {
            best.putIfAbsent(record.getEvent(), PbResponse.from(record));
        }

        return List.copyOf(best.values());
    }

    private User loadLinkedAthlete(String coachUsername, Long athleteId) {
        User coach = getUserByUsername(coachUsername);
        requireRole(coach, Role.COACH);

        User athlete = userRepository.findById(athleteId)
                .filter(u -> u.getRole() == Role.ATHLETE)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy VĐV."));

        if (!coachAthleteRepository.existsByCoachAndAthleteAndStatus(coach, athlete, "ACCEPTED")) {
            throw new ResourceNotFoundException("Không tìm thấy VĐV.");
        }

        return athlete;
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
