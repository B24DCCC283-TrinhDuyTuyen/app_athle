package com.athletics.athletics_management.controller.api;

import com.athletics.athletics_management.dto.CandidateResponse;
import com.athletics.athletics_management.dto.LinkResponse;
import com.athletics.athletics_management.dto.LinkUserRequest;
import com.athletics.athletics_management.service.CoachAthleteService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Mọi thao tác đều lấy người dùng từ phiên đăng nhập. Service kiểm tra quyền trên từng liên kết (chống IDOR).
@RestController
@RequestMapping("/api/coach-athlete")
public class CoachAthleteApiController {

    private final CoachAthleteService coachAthleteService;

    public CoachAthleteApiController(CoachAthleteService coachAthleteService) {
        this.coachAthleteService = coachAthleteService;
    }

    @GetMapping("/links")
    public ResponseEntity<List<LinkResponse>> listLinks(Authentication authentication) {
        return ResponseEntity.ok(coachAthleteService.listLinksFor(authentication.getName()));
    }

    // Người có thể liên kết với mình (HLV thấy VĐV, VĐV thấy HLV)
    @GetMapping("/candidates")
    public ResponseEntity<List<CandidateResponse>> listCandidates(Authentication authentication) {
        return ResponseEntity.ok(coachAthleteService.listCandidatesFor(authentication.getName()));
    }

    // VĐV gửi yêu cầu cho HLV
    @PostMapping("/requests/to-coach")
    public ResponseEntity<Void> sendToCoach(
            @Valid @RequestBody LinkUserRequest request,
            Authentication authentication) {

        coachAthleteService.sendRequest(authentication.getName(), request.userId());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // HLV mời VĐV
    @PostMapping("/requests/to-athlete")
    public ResponseEntity<Void> inviteAthlete(
            @Valid @RequestBody LinkUserRequest request,
            Authentication authentication) {

        coachAthleteService.inviteAthlete(authentication.getName(), request.userId());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/links/{id}/accept")
    public ResponseEntity<Void> accept(
            @PathVariable Long id,
            Authentication authentication) {

        coachAthleteService.respondToRequest(authentication.getName(), id, true);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/links/{id}/reject")
    public ResponseEntity<Void> reject(
            @PathVariable Long id,
            Authentication authentication) {

        coachAthleteService.respondToRequest(authentication.getName(), id, false);
        return ResponseEntity.noContent().build();
    }

    // Hủy yêu cầu đang chờ do mình gửi, hoặc hủy liên kết đã chấp nhận
    @DeleteMapping("/links/{id}")
    public ResponseEntity<Void> remove(
            @PathVariable Long id,
            Authentication authentication) {

        coachAthleteService.removeLink(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
