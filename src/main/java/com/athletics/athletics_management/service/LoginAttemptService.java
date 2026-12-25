package com.athletics.athletics_management.service;

import com.athletics.athletics_management.exception.TooManyLoginAttemptsException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

// Giới hạn đăng nhập sai theo tên đăng nhập và theo IP.
// Dữ liệu lưu trong bộ nhớ nên sẽ mất khi khởi động lại ứng dụng.
@Service
public class LoginAttemptService {

    static final int MAX_FAILURES_PER_USER = 5;
    static final int MAX_FAILURES_PER_IP = 20;
    static final Duration WINDOW = Duration.ofMinutes(15);
    static final Duration LOCK_DURATION = Duration.ofMinutes(15);

    private final Clock clock;
    private final Map<String, Attempts> attempts = new HashMap<>();

    @Autowired
    public LoginAttemptService() {
        this(Clock.systemUTC());
    }

    // Constructor có Clock để test có thể giả lập thời gian
    LoginAttemptService(Clock clock) {
        this.clock = clock;
    }

    // Gọi trước khi xác thực. Ném TooManyLoginAttemptsException nếu đang bị khóa.
    public synchronized void checkAllowed(String username, String ip) {
        throwIfLocked(userKey(username));
        throwIfLocked(ipKey(ip));
    }

    // Gọi khi đăng nhập sai. Đếm cho cả tài khoản lẫn IP.
    public synchronized void recordFailure(String username, String ip) {
        countFailure(userKey(username), MAX_FAILURES_PER_USER);
        countFailure(ipKey(ip), MAX_FAILURES_PER_IP);
    }

    // Đăng nhập đúng thì xóa bộ đếm của tài khoản đó
    public synchronized void recordSuccess(String username) {
        attempts.remove(userKey(username));
    }

    private void throwIfLocked(String key) {
        Attempts entry = attempts.get(key);
        if (entry == null || entry.lockedUntil == null) {
            return;
        }

        if (Instant.now(clock).isBefore(entry.lockedUntil)) {
            throw new TooManyLoginAttemptsException(LOCK_DURATION.toMinutes());
        }

        // Hết thời gian khóa thì bắt đầu đếm lại từ đầu
        attempts.remove(key);
    }

    private void countFailure(String key, int maxFailures) {
        Instant now = Instant.now(clock);
        Attempts entry = attempts.computeIfAbsent(key, k -> new Attempts(now));

        // Hết cửa sổ thời gian thì đặt lại bộ đếm
        if (Duration.between(entry.windowStart, now).compareTo(WINDOW) > 0) {
            entry.failures = 0;
            entry.windowStart = now;
        }

        entry.failures++;
        if (entry.failures >= maxFailures) {
            entry.lockedUntil = now.plus(LOCK_DURATION);
        }
    }

    private static String userKey(String username) {
        return "user:" + username.trim().toLowerCase(Locale.ROOT);
    }

    private static String ipKey(String ip) {
        return "ip:" + ip;
    }

    private static final class Attempts {
        private int failures;
        private Instant windowStart;
        private Instant lockedUntil;

        private Attempts(Instant windowStart) {
            this.windowStart = windowStart;
        }
    }
}
