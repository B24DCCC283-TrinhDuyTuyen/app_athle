package com.athletics.athletics_management.controller.api;

import com.athletics.athletics_management.dto.CreateRecordRequest;
import com.athletics.athletics_management.dto.PbResponse;
import com.athletics.athletics_management.dto.RecordResponse;
import com.athletics.athletics_management.service.PerformanceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/performance")
public class PerformanceApiController {

    private final PerformanceService performanceService;

    public PerformanceApiController(PerformanceService performanceService) {
        this.performanceService = performanceService;
    }

    // VĐV chưa có HLV tự ghi thành tích của mình
    @PostMapping("/records")
    public ResponseEntity<RecordResponse> createSelfRecord(
            @Valid @RequestBody CreateRecordRequest request,
            Authentication authentication) {

        RecordResponse record = performanceService.createSelfRecord(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(record);
    }

    // HLV ghi thành tích cho VĐV đã liên kết với mình
    @PostMapping("/athletes/{athleteId}/records")
    public ResponseEntity<RecordResponse> createRecordForAthlete(
            @PathVariable Long athleteId,
            @Valid @RequestBody CreateRecordRequest request,
            Authentication authentication) {

        RecordResponse record = performanceService.createRecordForAthlete(
                authentication.getName(), athleteId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(record);
    }

    @GetMapping("/records/me")
    public ResponseEntity<List<RecordResponse>> listMyRecords(Authentication authentication) {
        return ResponseEntity.ok(performanceService.listMyRecords(authentication.getName()));
    }

    @GetMapping("/records/me/pb")
    public ResponseEntity<List<PbResponse>> myPersonalBests(Authentication authentication) {
        return ResponseEntity.ok(performanceService.myPersonalBests(authentication.getName()));
    }

    // HLV xem thành tích của VĐV đã liên kết
    @GetMapping("/athletes/{athleteId}/records")
    public ResponseEntity<List<RecordResponse>> listAthleteRecords(
            @PathVariable Long athleteId,
            Authentication authentication) {

        return ResponseEntity.ok(
                performanceService.listAthleteRecords(authentication.getName(), athleteId));
    }

    @GetMapping("/athletes/{athleteId}/pb")
    public ResponseEntity<List<PbResponse>> athletePersonalBests(
            @PathVariable Long athleteId,
            Authentication authentication) {

        return ResponseEntity.ok(
                performanceService.athletePersonalBests(authentication.getName(), athleteId));
    }
}
