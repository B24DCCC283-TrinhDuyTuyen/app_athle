package com.athletics.athletics_management.dto;

// Số liệu tóm tắt cho trang tổng quan.
// HLV: linkedCount là số VĐV đã được chấp nhận liên kết.
// VĐV: linkedCount là số HLV đã được chấp nhận liên kết.
public record DashboardSummaryResponse(String role, long linkedCount) {
}
