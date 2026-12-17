package com.athletics.athletics_management.dto;

import jakarta.validation.constraints.NotNull;

// userId là id của bên kia: id HLV khi VĐV gửi yêu cầu, id VĐV khi HLV mời
public record LinkUserRequest(
        @NotNull(message = "Thiếu mã người dùng.") Long userId) {
}
