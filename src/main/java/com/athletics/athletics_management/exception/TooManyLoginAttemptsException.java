package com.athletics.athletics_management.exception;

// Đăng nhập sai quá nhiều lần, tài khoản hoặc IP đang bị tạm khóa
public class TooManyLoginAttemptsException extends RuntimeException {

    public TooManyLoginAttemptsException(long lockMinutes) {
        super("Bạn đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau " + lockMinutes + " phút.");
    }
}
