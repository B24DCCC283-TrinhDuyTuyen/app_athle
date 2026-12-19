package com.athletics.athletics_management.repository;

import com.athletics.athletics_management.entity.TrainingPlan;
import com.athletics.athletics_management.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrainingPlanRepository extends JpaRepository<TrainingPlan, Long> {

    List<TrainingPlan> findByCoachOrderByStartDateDesc(User coach);

    List<TrainingPlan> findByAthleteOrderByStartDateDesc(User athlete);
}
