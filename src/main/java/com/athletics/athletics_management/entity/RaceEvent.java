package com.athletics.athletics_management.entity;

// Các nội dung chạy. Lưu thời gian dưới dạng mili giây, hiển thị do frontend định dạng.
public enum RaceEvent {
    M100("100m"),
    M200("200m"),
    M400("400m"),
    M800("800m"),
    M1500("1500m"),
    M5000("5000m"),
    M10000("10000m");

    private final String label;

    RaceEvent(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
