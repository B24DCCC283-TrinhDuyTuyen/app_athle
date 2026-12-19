package com.athletics.athletics_management.dto;

import com.athletics.athletics_management.entity.SessionStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateSessionStatusRequest(@NotNull SessionStatus status) {
}
