package com.athletics.athletics_management.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// Dữ liệu client được phép sửa trên trang hồ sơ
public record UpdateProfileRequest(
        @NotBlank(message = "Họ tên không được để trống.") @Size(max = 100, message = "Họ tên tối đa 100 ký tự.") String fullName,

        @NotBlank(message = "Email không được để trống.") @Email(message = "Email không đúng định dạng.") @Size(max = 100, message = "Email tối đa 100 ký tự.") String email) {
}
