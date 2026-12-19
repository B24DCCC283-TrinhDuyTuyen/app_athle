package com.athletics.athletics_management.controller.api;

import com.athletics.athletics_management.dto.CreatePlanRequest;
import com.athletics.athletics_management.dto.CreateSessionRequest;
import com.athletics.athletics_management.dto.PlanResponse;
import com.athletics.athletics_management.dto.SessionResponse;
import com.athletics.athletics_management.dto.UpdateSessionStatusRequest;
import com.athletics.athletics_management.service.TrainingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Người dùng lấy từ phiên đăng nhập. Service kiểm tra quyền trên từng kế hoạch (chống IDOR).
@RestController
@RequestMapping("/api/training-plans")
public class TrainingPlanApiController {

    private final TrainingService trainingService;

    public TrainingPlanApiController(TrainingService trainingService) {
        this.trainingService = trainingService;
    }

    @GetMapping
    public ResponseEntity<List<PlanResponse>> listPlans(Authentication authentication) {
        return ResponseEntity.ok(trainingService.listPlansFor(authentication.getName()));
    }

    // Chỉ HLV đã liên kết với VĐV mới được lập kế hoạch
    @PostMapping
    public ResponseEntity<PlanResponse> createPlan(
            @Valid @RequestBody CreatePlanRequest request,
            Authentication authentication) {

        PlanResponse plan = trainingService.createPlan(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(plan);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlanResponse> getPlan(
            @PathVariable Long id,
            Authentication authentication) {

        return ResponseEntity.ok(trainingService.getPlan(authentication.getName(), id));
    }

    @PostMapping("/{id}/sessions")
    public ResponseEntity<SessionResponse> addSession(
            @PathVariable Long id,
            @Valid @RequestBody CreateSessionRequest request,
            Authentication authentication) {

        SessionResponse session = trainingService.addSession(authentication.getName(), id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(session);
    }

    // VĐV đánh dấu buổi tập đã hoàn thành hoặc bỏ qua
    @PutMapping("/sessions/{sessionId}/status")
    public ResponseEntity<Void> updateSessionStatus(
            @PathVariable Long sessionId,
            @Valid @RequestBody UpdateSessionStatusRequest request,
            Authentication authentication) {

        trainingService.updateSessionStatus(authentication.getName(), sessionId, request.status());
        return ResponseEntity.noContent().build();
    }
}
