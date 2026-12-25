package com.athletics.athletics_management.exception;

// Kế thừa IllegalArgumentException để lỗi này được xử lý như lỗi 400 nếu không có handler riêng
public class DuplicateResourceException extends IllegalArgumentException {

    public DuplicateResourceException(String message) {
        super(message);
    }
}