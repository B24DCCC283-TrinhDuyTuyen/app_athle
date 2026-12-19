package com.athletics.athletics_management.repository;

import com.athletics.athletics_management.entity.TrainingPlan;
import com.athletics.athletics_management.entity.TrainingSession;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingSessionRepository extends JpaRepository<TrainingSession, Long> {

    List<TrainingSession> findByPlanOrderBySessionDateAsc(TrainingPlan plan);
}
