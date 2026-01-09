package com.employeemanagement.controller;

import java.time.LocalDate;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.model.Attendance;
import com.employeemanagement.service.AttendanceService;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:3000")
public class AttendanceController {
    
    @Autowired
    private AttendanceService attendanceService;
    
    @PostMapping
    public ResponseEntity<Attendance> recordAttendance(@RequestBody Attendance attendance) {
        return ResponseEntity.ok(attendanceService.recordAttendance(attendance));
    }
    
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<?> getEmployeeAttendance(
            @PathVariable String employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) 
            LocalDate date) {
        
        if (date != null) {
            // Get attendance for specific date
            return ResponseEntity.ok(
                attendanceService.getAttendanceByEmployeeAndDateRange(
                    employeeId, date, date
                )
            );
        }
        return ResponseEntity.ok(attendanceService.getAttendanceByEmployee(employeeId));
    }
    
    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getAttendanceSummary(
            @RequestParam String employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        Map<String, Object> summary = attendanceService.getAttendanceSummary(
            employeeId, startDate, endDate);
        return ResponseEntity.ok(summary);
    }
    
    @GetMapping("/today")
    public ResponseEntity<?> getTodayAttendance() {
        return ResponseEntity.ok(
            attendanceService.getAttendanceByEmployeeAndDateRange(
                null, LocalDate.now(), LocalDate.now()
            )
        );
    }
}