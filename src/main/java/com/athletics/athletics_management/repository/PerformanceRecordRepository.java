package com.athletics.athletics_management.repository;

import com.athletics.athletics_management.entity.PerformanceRecord;
import com.athletics.athletics_management.entity.RecordKind;
import com.athletics.athletics_management.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PerformanceRecordRepository extends JpaRepository<PerformanceRecord, Long> {

    List<PerformanceRecord> findByAthleteOrderByRecordedDateDesc(User athlete);

    // Sắp xếp theo thời gian tăng dần để lần đầu gặp mỗi nội dung chính là thành tích tốt nhất
    List<PerformanceRecord> findByAthleteAndKindOrderByTimeMillisAsc(User athlete, RecordKind kind);
}
