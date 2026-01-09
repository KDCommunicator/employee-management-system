package com.employeemanagement.controller;

import com.employeemanagement.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "http://localhost:3000")
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(analyticsService.getDashboardStats());
    }

    @GetMapping("/attendance")
    public ResponseEntity<Map<String, Object>> getAttendanceAnalytics(
            @RequestParam(defaultValue = "MONTHLY") String period) {
        return ResponseEntity.ok(analyticsService.getAttendanceAnalytics(period));
    }

    @GetMapping("/performance")
    public ResponseEntity<Map<String, Object>> getPerformanceAnalytics() {
        return ResponseEntity.ok(analyticsService.getPerformanceAnalytics());
    }

    @GetMapping("/tasks")
    public ResponseEntity<Map<String, Object>> getTaskAnalytics(
            @RequestParam(required = false) String employeeId,
            @RequestParam(defaultValue = "MONTHLY") String period) {
        return ResponseEntity.ok(analyticsService.getTaskAnalytics(employeeId, period));
    }

    @GetMapping("/payroll")
    public ResponseEntity<Map<String, Object>> getPayrollAnalytics(
            @RequestParam(required = false) String yearMonth) {
        YearMonth ym = yearMonth != null ? YearMonth.parse(yearMonth) : null;
        return ResponseEntity.ok(analyticsService.getPayrollAnalytics(ym));
    }

    @GetMapping("/time-tracking")
    public ResponseEntity<Map<String, Object>> getTimeTrackingAnalytics(
            @RequestParam(defaultValue = "MONTHLY") String period) {
        return ResponseEntity.ok(analyticsService.getTimeTrackingAnalytics(period));
    }

    @PostMapping("/reports/generate")
    public ResponseEntity<Map<String, Object>> generateReport(
            @RequestParam String reportType,
            @RequestBody Map<String, String> filters) {
        return ResponseEntity.ok(analyticsService.generateReport(reportType, filters));
    }

    @GetMapping("/reports/types")
    public ResponseEntity<Map<String, String>> getReportTypes() {
        Map<String, String> reportTypes = new HashMap<>();
        reportTypes.put("ATTENDANCE_SUMMARY", "Attendance Summary Report");
        reportTypes.put("PAYROLL_SUMMARY", "Payroll Summary Report");
        reportTypes.put("PERFORMANCE_SUMMARY", "Performance Summary Report");
        reportTypes.put("TASK_SUMMARY", "Task Summary Report");
        reportTypes.put("EMPLOYEE_DEMOGRAPHICS", "Employee Demographics Report");
        return ResponseEntity.ok(reportTypes);
    }
}