package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.User;

// Thông tin tối thiểu để người dùng chọn đối tượng liên kết. Không có email, vai trò hay mật khẩu.
public record CandidateResponse(Long id, String username, String fullName) {

    public static CandidateResponse from(User user) {
        return new CandidateResponse(user.getId(), user.getUsername(), user.getFullName());
    }
}
