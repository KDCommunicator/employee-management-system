package com.employeemanagement.repository;

import com.employeemanagement.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    
    List<Task> findByEmployeeId(String employeeId);
    
    List<Task> findByProjectId(String projectId);
    
    List<Task> findByStatus(String status);
    
    List<Task> findByPriority(String priority);
    
    List<Task> findByEmployeeIdAndStatus(String employeeId, String status);
    
    List<Task> findByEmployeeIdAndPriority(String employeeId, String priority);
    
    List<Task> findByStatusAndPriority(String status, String priority);
    
    List<Task> findByEmployeeIdAndStatusAndPriority(String employeeId, String status, String priority);
    
    List<Task> findByDueDateBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    @Query("SELECT t FROM Task t WHERE t.createdAt BETWEEN :startDate AND :endDate")
    List<Task> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate, 
                                      @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT t FROM Task t WHERE t.employeeId = :employeeId AND t.createdAt BETWEEN :startDate AND :endDate")
    List<Task> findByEmployeeIdAndCreatedAtBetween(@Param("employeeId") String employeeId,
                                                   @Param("startDate") LocalDateTime startDate,
                                                   @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.employeeId = :employeeId AND t.status = 'COMPLETED'")
    Long countCompletedTasksByEmployee(@Param("employeeId") String employeeId);
    
    @Query("SELECT COUNT(t) FROM Task t WHERE t.employeeId = :employeeId AND t.status != 'COMPLETED' AND t.dueDate < CURRENT_DATE")
    Long countOverdueTasksByEmployee(@Param("employeeId") String employeeId);
    
    List<Task> findByEmployeeIdAndDueDateBeforeAndStatusNot(String employeeId, LocalDateTime dueDate, String status);
}