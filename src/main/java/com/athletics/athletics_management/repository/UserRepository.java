
package com.athletics.athletics_management.repository;

import com.athletics.athletics_management.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    // Dùng khi đổi email: loại chính user đang sửa khỏi phép kiểm tra trùng
    boolean existsByEmailAndIdNot(String email, Long id);
}
