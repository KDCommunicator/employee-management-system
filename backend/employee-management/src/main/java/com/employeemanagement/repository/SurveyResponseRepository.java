package com.employeemanagement.repository;

import com.employeemanagement.model.SurveyResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SurveyResponseRepository extends JpaRepository<SurveyResponse, Long> {
    
    List<SurveyResponse> findBySurveyId(Long surveyId);
    
    List<SurveyResponse> findByEmployeeId(String employeeId);
    
    SurveyResponse findBySurveyIdAndEmployeeId(Long surveyId, String employeeId);
    
    @Query("SELECT sr FROM SurveyResponse sr WHERE sr.surveyId = :surveyId AND sr.anonymous = false")
    List<SurveyResponse> findNonAnonymousResponsesBySurvey(@Param("surveyId") Long surveyId);
    
    @Query("SELECT COUNT(sr) FROM SurveyResponse sr WHERE sr.surveyId = :surveyId")
    Long countResponsesBySurvey(@Param("surveyId") Long surveyId);
    
    @Query("SELECT AVG(sr.overallScore) FROM SurveyResponse sr WHERE sr.surveyId = :surveyId AND sr.overallScore IS NOT NULL")
    Double calculateAverageScoreBySurvey(@Param("surveyId") Long surveyId);
    
    @Query("SELECT sr.department, AVG(sr.overallScore) FROM SurveyResponse sr WHERE sr.surveyId = :surveyId GROUP BY sr.department")
    List<Object[]> getAverageScoreByDepartment(@Param("surveyId") Long surveyId);
    
    @Query("SELECT COUNT(sr) FROM SurveyResponse sr WHERE sr.surveyId = :surveyId AND sr.department = :department")
    Long countResponsesByDepartment(@Param("surveyId") Long surveyId, @Param("department") String department);
    
    @Query("SELECT sr FROM SurveyResponse sr WHERE sr.surveyId = :surveyId ORDER BY sr.submittedAt DESC")
    List<SurveyResponse> findLatestResponses(@Param("surveyId") Long surveyId);
}