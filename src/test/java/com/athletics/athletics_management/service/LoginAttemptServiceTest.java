package com.athletics.athletics_management.service;

import com.athletics.athletics_management.exception.TooManyLoginAttemptsException;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LoginAttemptServiceTest {

    private static final String IP = "10.0.0.1";

    private final MutableClock clock = new MutableClock(Instant.parse("2026-12-25T12:00:00Z"));
    private final LoginAttemptService service = new LoginAttemptService(clock);

    @Test
    void lockAccountAfterFiveFailures() {
        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_USER; i++) {
            service.recordFailure("alice", IP);
        }

        assertThatThrownBy(() -> service.checkAllowed("alice", IP))
                .isInstanceOf(TooManyLoginAttemptsException.class);
    }

    @Test
    void lockDoesNotAffectOtherAccountsFromOtherIps() {
        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_USER; i++) {
            service.recordFailure("alice", IP);
        }

        assertThatCode(() -> service.checkAllowed("bob", "10.0.0.2")).doesNotThrowAnyException();
    }

    @Test
    void usernameIsCaseInsensitive() {
        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_USER; i++) {
            service.recordFailure("Alice", IP);
        }

        assertThatThrownBy(() -> service.checkAllowed("alice", IP))
                .isInstanceOf(TooManyLoginAttemptsException.class);
    }

    @Test
    void successfulLoginResetsAccountCounter() {
        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_USER - 1; i++) {
            service.recordFailure("alice", IP);
        }
        service.recordSuccess("alice");

        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_USER - 1; i++) {
            service.recordFailure("alice", IP);
        }

        assertThatCode(() -> service.checkAllowed("alice", IP)).doesNotThrowAnyException();
    }

    @Test
    void ipLimitBlocksManyUsernamesFromSameIp() {
        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_IP; i++) {
            service.recordFailure("user" + i, IP);
        }

        assertThatThrownBy(() -> service.checkAllowed("someone_new", IP))
                .isInstanceOf(TooManyLoginAttemptsException.class);
    }

    @Test
    void lockExpiresAfterLockDuration() {
        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_USER; i++) {
            service.recordFailure("alice", IP);
        }

        clock.advance(LoginAttemptService.LOCK_DURATION.plusSeconds(1));

        assertThatCode(() -> service.checkAllowed("alice", IP)).doesNotThrowAnyException();
    }

    @Test
    void failuresOutsideWindowDoNotAccumulate() {
        for (int i = 0; i < LoginAttemptService.MAX_FAILURES_PER_USER - 1; i++) {
            service.recordFailure("alice", IP);
        }

        clock.advance(LoginAttemptService.WINDOW.plusSeconds(1));
        service.recordFailure("alice", IP);

        assertThatCode(() -> service.checkAllowed("alice", IP)).doesNotThrowAnyException();
    }

    // Đồng hồ có thể chỉnh để test thời gian khóa và cửa sổ đếm
    private static final class MutableClock extends Clock {
        private Instant now;

        MutableClock(Instant start) {
            this.now = start;
        }

        void advance(Duration duration) {
            this.now = now.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }
}
