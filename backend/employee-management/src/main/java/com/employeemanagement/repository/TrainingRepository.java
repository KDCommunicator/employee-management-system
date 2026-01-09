package com.employeemanagement.repository;

import com.employeemanagement.model.Training;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional; // Add this import

@Repository
public interface TrainingRepository extends JpaRepository<Training, Long> {
    
    List<Training> findByTrainingType(String type);
    
    List<Training> findByStatus(String status);
    
    List<Training> findByProvider(String provider);
    
    List<Training> findByStartDateBetween(LocalDate startDate, LocalDate endDate);
    
    List<Training> findByStartDateAfter(LocalDate date);
    
    @Query("SELECT t FROM Training t WHERE t.endDate < CURRENT_DATE AND t.status = 'ONGOING'")
    List<Training> findCompletedTrainings();
    
    @Query("SELECT t FROM Training t WHERE t.startDate <= CURRENT_DATE AND t.endDate >= CURRENT_DATE AND t.status = 'UPCOMING'")
    List<Training> findOngoingTrainings();
    
    @Query("SELECT t FROM Training t WHERE t.startDate > CURRENT_DATE AND t.status = 'UPCOMING'")
    List<Training> findUpcomingTrainings();
    
    Optional<Training> findByTrainingId(String trainingId); // This line needs Optional import
    
    @Query("SELECT t FROM Training t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Training> searchByKeyword(@Param("keyword") String keyword);
    
    @Query("SELECT t FROM Training t WHERE t.maxParticipants > t.currentParticipants AND t.status = 'UPCOMING'")
    List<Training> findAvailableTrainings();
}