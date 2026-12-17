package com.athletics.athletics_management.controller.api;

import com.athletics.athletics_management.dto.UpdateProfileRequest;
import com.athletics.athletics_management.dto.UserResponse;
import com.athletics.athletics_management.entity.User;
import com.athletics.athletics_management.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserApiController {

    private final UserService userService;

    public UserApiController(UserService userService) {
        this.userService = userService;
    }

    // Không có {id} trong URL: người dùng chỉ sửa được chính mình, không sửa được người khác (chống IDOR)
    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateMe(
            @Valid @RequestBody UpdateProfileRequest request,
            Authentication authentication) {

        User user = userService.updateProfile(
                authentication.getName(),
                request.fullName(),
                request.email());
        return ResponseEntity.ok(UserResponse.from(user));
    }
}
