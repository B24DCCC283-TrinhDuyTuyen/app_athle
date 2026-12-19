
package com.athletics.athletics_management.service;

import com.athletics.athletics_management.dto.CandidateResponse;
import com.athletics.athletics_management.dto.LinkResponse;
import com.athletics.athletics_management.entity.CoachAthlete;
import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.repository.CoachAthleteRepository;
import com.athletics.athletics_management.repository.UserRepository;
import com.athletics.athletics_management.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CoachAthleteService {

    private final CoachAthleteRepository coachAthleteRepository;
    private final UserRepository userRepository;

    public CoachAthleteService(
            CoachAthleteRepository coachAthleteRepository,
            UserRepository userRepository) {
        this.coachAthleteRepository = coachAthleteRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<User> getAllCoaches() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == Role.COACH)
                .filter(User::isEnabled)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CoachAthlete> getRequestsForAthlete(String username) {
        User athlete = getUserByUsername(username);
        requireRole(athlete, Role.ATHLETE);

        return coachAthleteRepository
                .findByAthleteOrderByRequestedAtDesc(athlete);
    }

    @Transactional(readOnly = true)
    public List<CoachAthlete> getRequestsForCoach(String username) {
        User coach = getUserByUsername(username);
        requireRole(coach, Role.COACH);

        return coachAthleteRepository
                .findByCoachOrderByRequestedAtDesc(coach);
    }

    @Transactional(readOnly = true)
    public List<CoachAthlete> getLinkedAthletesForCoach(String username) {
        User coach = getUserByUsername(username);
        requireRole(coach, Role.COACH);

        return coachAthleteRepository
                .findByCoachAndStatusOrderByRequestedAtDesc(coach, "ACCEPTED");
    }

    @Transactional(readOnly = true)
    public List<CoachAthlete> getLinkedCoachesForAthlete(String username) {
        User athlete = getUserByUsername(username);
        requireRole(athlete, Role.ATHLETE);

        return coachAthleteRepository
                .findByAthleteOrderByRequestedAtDesc(athlete)
                .stream()
                .filter(link -> "ACCEPTED".equals(link.getStatus()))
                .toList();
    }

    // VĐV gửi yêu cầu cho HLV (luồng cũ, Thymeleaf vẫn dùng)
    @Transactional
    public void sendRequest(String athleteUsername, Long coachId) {
        User athlete = getUserByUsername(athleteUsername);
        requireRole(athlete, Role.ATHLETE);

        User coach = userRepository.findById(coachId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy HLV."));

        requireRole(coach, Role.COACH);

        if (!coach.isEnabled()) {
            throw new IllegalArgumentException(
                    "Tài khoản HLV hiện không hoạt động.");
        }

        openRequest(coach, athlete, Role.ATHLETE);
    }

    // HLV mời VĐV (luồng mới của giai đoạn 6)
    @Transactional
    public void inviteAthlete(String coachUsername, Long athleteId) {
        User coach = getUserByUsername(coachUsername);
        requireRole(coach, Role.COACH);

        User athlete = userRepository.findById(athleteId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy VĐV."));

        requireRole(athlete, Role.ATHLETE);

        if (!athlete.isEnabled()) {
            throw new IllegalArgumentException(
                    "Tài khoản VĐV hiện không hoạt động.");
        }

        openRequest(coach, athlete, Role.COACH);
    }

    // Chấp nhận hoặc từ chối. Chỉ bên KHÔNG phải người gửi mới được trả lời.
    @Transactional
    public void respondToRequest(
            String username, Long requestId, boolean accept) {

        User user = getUserByUsername(username);
        CoachAthlete link = findLinkForParticipant(user, requestId);

        if (!"PENDING".equals(link.getStatus())) {
            throw new IllegalArgumentException(
                    "Yêu cầu này đã được xử lý.");
        }

        if (link.effectiveInitiator() == roleInLink(user, link)) {
            throw new IllegalArgumentException(
                    "Bạn là người gửi yêu cầu này nên không thể tự chấp nhận hoặc từ chối.");
        }

        link.setStatus(accept ? "ACCEPTED" : "REJECTED");
        link.setRespondedAt(LocalDateTime.now());
        coachAthleteRepository.save(link);
    }

    // Hủy yêu cầu do chính mình gửi (đang chờ) hoặc hủy liên kết đã chấp nhận (cả hai bên đều làm được)
    @Transactional
    public void removeLink(String username, Long linkId) {
        User user = getUserByUsername(username);
        CoachAthlete link = findLinkForParticipant(user, linkId);

        if ("PENDING".equals(link.getStatus())) {
            if (link.effectiveInitiator() != roleInLink(user, link)) {
                throw new IllegalArgumentException(
                        "Hãy chấp nhận hoặc từ chối lời mời này, không thể hủy.");
            }
        } else if (!"ACCEPTED".equals(link.getStatus())) {
            throw new IllegalArgumentException(
                    "Chỉ có thể hủy yêu cầu đang chờ hoặc hủy liên kết đã chấp nhận.");
        }

        coachAthleteRepository.delete(link);
    }

    // Danh sách mọi liên kết của người đang đăng nhập, dạng DTO an toàn để trả ra API
    @Transactional(readOnly = true)
    public List<LinkResponse> listLinksFor(String username) {
        User user = getUserByUsername(username);

        List<CoachAthlete> links = user.getRole() == Role.COACH
                ? coachAthleteRepository.findByCoachOrderByRequestedAtDesc(user)
                : coachAthleteRepository.findByAthleteOrderByRequestedAtDesc(user);

        return links.stream().map(LinkResponse::from).toList();
    }

    // Danh sách người có thể liên kết: HLV thấy VĐV, VĐV thấy HLV. Chỉ trả id, tên đăng nhập và họ tên.
    @Transactional(readOnly = true)
    public List<CandidateResponse> listCandidatesFor(String username) {
        User me = getUserByUsername(username);
        Role target = me.getRole() == Role.COACH ? Role.ATHLETE : Role.COACH;

        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == target)
                .filter(User::isEnabled)
                .filter(u -> !u.getId().equals(me.getId()))
                .map(CandidateResponse::from)
                .toList();
    }

    // Tạo yêu cầu mới, hoặc mở lại yêu cầu cũ đã bị từ chối
    private void openRequest(User coach, User athlete, Role initiator) {
        var existing = coachAthleteRepository.findByCoachAndAthlete(coach, athlete);

        if (existing.isPresent()) {
            CoachAthlete link = existing.get();

            if ("PENDING".equals(link.getStatus())) {
                throw new IllegalArgumentException(
                        link.effectiveInitiator() == initiator
                                ? "Bạn đã gửi yêu cầu này rồi, hãy chờ phản hồi."
                                : "Bên kia đã gửi yêu cầu cho bạn. Hãy vào mục lời mời để chấp nhận.");
            }

            if ("ACCEPTED".equals(link.getStatus())) {
                throw new IllegalArgumentException(
                        "Hai bên đã được liên kết.");
            }

            link.setStatus("PENDING");
            link.setInitiatedBy(initiator);
            link.setRequestedAt(LocalDateTime.now());
            link.setRespondedAt(null);
            coachAthleteRepository.save(link);
            return;
        }

        CoachAthlete link = new CoachAthlete();
        link.setCoach(coach);
        link.setAthlete(athlete);
        link.setInitiatedBy(initiator);
        link.setStatus("PENDING");
        link.setRequestedAt(LocalDateTime.now());

        coachAthleteRepository.save(link);
    }

    // Lấy liên kết theo id, và chỉ cho phép khi người gọi là một trong hai bên.
    // Không phải bên liên quan thì trả 404 (không tiết lộ liên kết có tồn tại hay không).
    private CoachAthlete findLinkForParticipant(User user, Long linkId) {
        CoachAthlete link = coachAthleteRepository.findById(linkId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu liên kết."));

        boolean isParticipant = link.getCoach().getId().equals(user.getId())
                || link.getAthlete().getId().equals(user.getId());

        if (!isParticipant) {
            throw new ResourceNotFoundException("Không tìm thấy yêu cầu liên kết.");
        }
        return link;
    }

    // User này đóng vai trò gì trong liên kết này
    private Role roleInLink(User user, CoachAthlete link) {
        return link.getCoach().getId().equals(user.getId()) ? Role.COACH : Role.ATHLETE;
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
