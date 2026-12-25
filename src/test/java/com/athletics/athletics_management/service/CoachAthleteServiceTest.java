package com.athletics.athletics_management.service;

import com.athletics.athletics_management.entity.CoachAthlete;
import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.exception.ResourceNotFoundException;
import com.athletics.athletics_management.repository.CoachAthleteRepository;
import com.athletics.athletics_management.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Kiểm tra chống IDOR cho liên kết HLV–VĐV:
// người ngoài liên kết nhận 404, bên gửi không tự duyệt, bên nhận không tự hủy lời mời
class CoachAthleteServiceTest {

    private CoachAthleteRepository linkRepository;
    private UserRepository userRepository;
    private CoachAthleteService service;

    private User coach;
    private User athlete;
    private User outsider;
    private CoachAthlete invitePending;   // HLV mời VĐV, đang chờ VĐV trả lời
    private CoachAthlete accepted;

    @BeforeEach
    void setUp() {
        linkRepository = mock(CoachAthleteRepository.class);
        userRepository = mock(UserRepository.class);
        service = new CoachAthleteService(linkRepository, userRepository);

        coach = user(1L, "coach", Role.COACH);
        athlete = user(2L, "athlete", Role.ATHLETE);
        outsider = user(3L, "outsider", Role.ATHLETE);

        invitePending = link(10L, coach, athlete, "PENDING", Role.COACH);
        accepted = link(11L, coach, athlete, "ACCEPTED", Role.COACH);

        when(userRepository.findByUsername("coach")).thenReturn(Optional.of(coach));
        when(userRepository.findByUsername("athlete")).thenReturn(Optional.of(athlete));
        when(userRepository.findByUsername("outsider")).thenReturn(Optional.of(outsider));
        when(linkRepository.findById(10L)).thenReturn(Optional.of(invitePending));
        when(linkRepository.findById(11L)).thenReturn(Optional.of(accepted));
    }

    @Test
    void outsiderCannotAcceptLink() {
        assertThatExceptionOfType(ResourceNotFoundException.class)
                .isThrownBy(() -> service.respondToRequest("outsider", 10L, true));
        verify(linkRepository, never()).save(any(CoachAthlete.class));
    }

    @Test
    void outsiderCannotRemoveLink() {
        assertThatExceptionOfType(ResourceNotFoundException.class)
                .isThrownBy(() -> service.removeLink("outsider", 11L));
        verify(linkRepository, never()).delete(any(CoachAthlete.class));
    }

    @Test
    void inviterCannotAcceptOwnInvite() {
        assertThatThrownBy(() -> service.respondToRequest("coach", 10L, true))
                .isExactlyInstanceOf(IllegalArgumentException.class);
        assertThat(invitePending.getStatus()).isEqualTo("PENDING");
    }

    @Test
    void receiverCanAcceptInvite() {
        service.respondToRequest("athlete", 10L, true);

        assertThat(invitePending.getStatus()).isEqualTo("ACCEPTED");
        verify(linkRepository).save(invitePending);
    }

    @Test
    void receiverCannotCancelPendingInvite() {
        assertThatThrownBy(() -> service.removeLink("athlete", 10L))
                .isExactlyInstanceOf(IllegalArgumentException.class);
        verify(linkRepository, never()).delete(any(CoachAthlete.class));
    }

    @Test
    void inviterCanCancelOwnPendingInvite() {
        service.removeLink("coach", 10L);

        verify(linkRepository).delete(invitePending);
    }

    @Test
    void eitherSideCanUnlinkAcceptedLink() {
        service.removeLink("athlete", 11L);

        verify(linkRepository).delete(accepted);
    }

    @Test
    void duplicatePendingInviteIsRejected() {
        when(userRepository.findById(2L)).thenReturn(Optional.of(athlete));
        when(linkRepository.findByCoachAndAthlete(coach, athlete)).thenReturn(Optional.of(invitePending));

        assertThatThrownBy(() -> service.inviteAthlete("coach", 2L))
                .isExactlyInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void athleteCannotInviteAthlete() {
        assertThatThrownBy(() -> service.inviteAthlete("athlete", 3L))
                .isExactlyInstanceOf(IllegalArgumentException.class);
        verify(linkRepository, never()).save(any(CoachAthlete.class));
    }

    private CoachAthlete link(long id, User coach, User athlete, String status, Role initiator) {
        CoachAthlete link = new CoachAthlete();
        ReflectionTestUtils.setField(link, "id", id);
        link.setCoach(coach);
        link.setAthlete(athlete);
        link.setStatus(status);
        link.setInitiatedBy(initiator);
        return link;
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
