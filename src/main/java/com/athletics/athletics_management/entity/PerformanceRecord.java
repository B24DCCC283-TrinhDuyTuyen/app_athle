package com.athletics.athletics_management.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

// Thành tích của VĐV. Thời gian lưu bằng mili giây để so sánh và tính kỷ lục chính xác.
@Entity
@Table(name = "performance_records")
public class PerformanceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "athlete_id", nullable = false)
    private User athlete;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private RaceEvent event;

    @Column(name = "time_millis", nullable = false)
    private long timeMillis;

    @Column(name = "recorded_date", nullable = false)
    private LocalDate recordedDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private RecordKind kind;

    @Column(length = 255)
    private String note;

    public PerformanceRecord() {
    }

    public Long getId() {
        return id;
    }

    public User getAthlete() {
        return athlete;
    }

    public void setAthlete(User athlete) {
        this.athlete = athlete;
    }

    public RaceEvent getEvent() {
        return event;
    }

    public void setEvent(RaceEvent event) {
        this.event = event;
    }

    public long getTimeMillis() {
        return timeMillis;
    }

    public void setTimeMillis(long timeMillis) {
        this.timeMillis = timeMillis;
    }

    public LocalDate getRecordedDate() {
        return recordedDate;
    }

    public void setRecordedDate(LocalDate recordedDate) {
        this.recordedDate = recordedDate;
    }

    public RecordKind getKind() {
        return kind;
    }

    public void setKind(RecordKind kind) {
        this.kind = kind;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
