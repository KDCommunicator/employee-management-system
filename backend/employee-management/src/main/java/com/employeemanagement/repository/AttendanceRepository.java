package com.employeemanagement.repository;

import com.employeemanagement.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    
    // Find by employee ID
    List<Attendance> findByEmployeeId(String employeeId);
    
    // Find by employee ID and date range
    List<Attendance> findByEmployeeIdAndDateBetween(String employeeId, LocalDate startDate, LocalDate endDate);
    
    // Find by date
    List<Attendance> findByDate(LocalDate date);
    
    // Find by employee ID and specific date
    List<Attendance> findByEmployeeIdAndDate(String employeeId, LocalDate date);
    
    // Find by date range
    List<Attendance> findByDateBetween(LocalDate startDate, LocalDate endDate);
    
    // Find by status
    List<Attendance> findByStatus(String status);
    
    // Find by date and status
    List<Attendance> findByDateAndStatus(LocalDate date, String status);
    
    // Find by employee ID and status
    List<Attendance> findByEmployeeIdAndStatus(String employeeId, String status);
    
    // Custom query example: Get attendance count for a specific date
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.date = :date AND a.status = :status")
    Long countByDateAndStatus(@Param("date") LocalDate date, @Param("status") String status);
    
    // Custom query: Get attendance for multiple employees
    @Query("SELECT a FROM Attendance a WHERE a.employeeId IN :employeeIds AND a.date BETWEEN :startDate AND :endDate")
    List<Attendance> findByEmployeeIdInAndDateBetween(
            @Param("employeeIds") List<String> employeeIds,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
    
    // Find active attendance (checked in but not checked out)
    @Query("SELECT a FROM Attendance a WHERE a.employeeId = :employeeId AND a.checkIn IS NOT NULL AND a.checkOut IS NULL AND a.date = :date")
    Optional<Attendance> findActiveAttendance(@Param("employeeId") String employeeId, @Param("date") LocalDate date);
    
    // Get monthly attendance summary for an employee
    @Query("SELECT a FROM Attendance a WHERE a.employeeId = :employeeId AND EXTRACT(MONTH FROM a.date) = :month AND EXTRACT(YEAR FROM a.date) = :year")
    List<Attendance> findByEmployeeIdAndMonth(
            @Param("employeeId") String employeeId,
            @Param("month") int month,
            @Param("year") int year
    );
    
    // Get attendance statistics
    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.employeeId = :employeeId AND a.date BETWEEN :startDate AND :endDate")
    Long countAttendanceByEmployeeAndDateRange(
            @Param("employeeId") String employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
    
    // Calculate average hours worked
    @Query("SELECT AVG(a.hoursWorked) FROM Attendance a WHERE a.employeeId = :employeeId AND a.date BETWEEN :startDate AND :endDate AND a.hoursWorked IS NOT NULL")
    Double calculateAverageHoursWorked(
            @Param("employeeId") String employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}