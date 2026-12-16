package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.Role;
import com.athletics.athletics_management.entity.User;

public record UserResponse(
        Long id,
        String username,
        String fullName,
        String email,
        Role role) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getRole());
    }
}