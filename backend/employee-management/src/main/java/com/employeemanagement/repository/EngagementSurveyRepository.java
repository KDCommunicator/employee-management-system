package com.employeemanagement.repository;

import com.employeemanagement.model.EngagementSurvey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface EngagementSurveyRepository extends JpaRepository<EngagementSurvey, Long> {
    
    List<EngagementSurvey> findBySurveyType(String surveyType);
    
    List<EngagementSurvey> findByFrequency(String frequency);
    
    List<EngagementSurvey> findByStatus(String status);
    
    List<EngagementSurvey> findByStartDateBetween(LocalDate startDate, LocalDate endDate);
    
    List<EngagementSurvey> findByTargetDepartment(String department);
    
    Optional<EngagementSurvey> findBySurveyId(String surveyId);
    
    @Query("SELECT es FROM EngagementSurvey es WHERE es.startDate <= CURRENT_DATE AND es.endDate >= CURRENT_DATE")
    List<EngagementSurvey> findActiveSurveys();
    
    @Query("SELECT es FROM EngagementSurvey es WHERE es.endDate < CURRENT_DATE AND es.status = 'ACTIVE'")
    List<EngagementSurvey> findExpiredSurveys();
    
    @Query("SELECT es FROM EngagementSurvey es WHERE es.startDate > CURRENT_DATE AND es.status = 'DRAFT'")
    List<EngagementSurvey> findUpcomingSurveys();
    
    @Query("SELECT es FROM EngagementSurvey es WHERE LOWER(es.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(es.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<EngagementSurvey> searchByKeyword(@Param("keyword") String keyword);
    
    @Query("SELECT es FROM EngagementSurvey es WHERE es.targetDepartment = :department OR es.targetDepartment = 'ALL'")
    List<EngagementSurvey> findByDepartmentOrAll(@Param("department") String department);
}