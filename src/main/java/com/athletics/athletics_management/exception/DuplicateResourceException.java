package com.athletics.athletics_management.exception;

// Kế thừa IllegalArgumentException để trang Thymeleaf cũ vẫn bắt được lỗi này
public class DuplicateResourceException extends IllegalArgumentException {

    public DuplicateResourceException(String message) {
        super(message);
    }
}