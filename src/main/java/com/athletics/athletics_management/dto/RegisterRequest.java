package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.Role;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Họ tên không được để trống.") @Size(max = 100) String fullName,

        @NotBlank(message = "Tên đăng nhập không được để trống.") @Size(min = 3, max = 50, message = "Tên đăng nhập từ 3 đến 50 ký tự.") String username,

        @NotBlank(message = "Email không được để trống.") @Email(message = "Email không đúng định dạng.") @Size(max = 100) String email,

        @NotBlank(message = "Mật khẩu không được để trống.") @Size(min = 6, max = 100, message = "Mật khẩu tối thiểu 6 ký tự.") String password,

        @NotNull(message = "Vai trò không được để trống.") Role role) {
}