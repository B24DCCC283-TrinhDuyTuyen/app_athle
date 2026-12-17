package com.athletics.athletics_management.service;

import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.exception.DuplicateResourceException;
import com.athletics.athletics_management.exception.ResourceNotFoundException;
import com.athletics.athletics_management.repository.UserRepository;

import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(
            String username,
            String email,
            String password,
            String fullName,
            Role role) {
        // Chuẩn hóa email về chữ thường để tránh trùng lặp do khác hoa thường
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByUsername(username)) {
            throw new DuplicateResourceException("Tên đăng nhập đã tồn tại!");
        }
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException("Email đã được sử dụng!");
        }
        User user = new User();
        user.setUsername(username);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(password));
        user.setFullName(fullName);
        user.setRole(role);
        user.setEnabled(true);
        return userRepository.save(user);
    }

    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản."));
    }

    // Chỉ cho sửa họ tên và email. Username, role, mật khẩu không đổi ở đây.
    @Transactional
    public User updateProfile(String username, String fullName, String email) {
        User user = findByUsername(username);
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailAndIdNot(normalizedEmail, user.getId())) {
            throw new DuplicateResourceException("Email đã được sử dụng!");
        }
        user.setFullName(fullName.trim());
        user.setEmail(normalizedEmail);
        return userRepository.save(user);
    }
}
