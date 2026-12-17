package com.athletics.athletics_management.controller.api;

import com.athletics.athletics_management.dto.DashboardSummaryResponse;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.service.DashboardService;
import com.athletics.athletics_management.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardApiController {

    private final UserService userService;
    private final DashboardService dashboardService;

    public DashboardApiController(UserService userService, DashboardService dashboardService) {
        this.userService = userService;
        this.dashboardService = dashboardService;
    }

    // Đường dẫn này cần đăng nhập (đã có anyRequest().authenticated() trong SecurityConfig)
    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> summary(Authentication authentication) {
        User user = userService.findByUsername(authentication.getName());
        return ResponseEntity.ok(dashboardService.summaryFor(user));
    }
}
