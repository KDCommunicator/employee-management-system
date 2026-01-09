package com.employeemanagement.service;

import com.employeemanagement.model.*;
import com.employeemanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private AttendanceRepository attendanceRepository;
    
    @Autowired
    private TaskRepository taskRepository;
    
    @Autowired
    private PayrollRepository payrollRepository;
    
    @Autowired
    private PerformanceReviewRepository performanceReviewRepository;
    
    @Autowired
    private TimeTrackingRepository timeTrackingRepository;
    
    // Dashboard Statistics
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        // Employee Statistics
        List<Employee> employees = employeeRepository.findAll();
        long totalEmployees = employees.size();
        long activeEmployees = employees.stream()
                .filter(e -> "ACTIVE".equals(e.getStatus()))
                .count();
        
        stats.put("totalEmployees", totalEmployees);
        stats.put("activeEmployees", activeEmployees);
        stats.put("inactiveEmployees", totalEmployees - activeEmployees);
        
        // Employee by type
        Map<String, Long> employeeByType = employees.stream()
                .collect(Collectors.groupingBy(Employee::getEmploymentType, Collectors.counting()));
        stats.put("employeeByType", employeeByType);
        
        // Department Statistics
        Map<String, Long> departmentStats = employees.stream()
                .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()));
        stats.put("departmentStats", departmentStats);
        
        // Today's Attendance
        LocalDate today = LocalDate.now();
        long presentToday = attendanceRepository.countByDateAndStatus(today, "PRESENT");
        long absentToday = attendanceRepository.countByDateAndStatus(today, "ABSENT");
        long lateToday = attendanceRepository.countByDateAndStatus(today, "LATE");
        
        stats.put("presentToday", presentToday);
        stats.put("absentToday", absentToday);
        stats.put("lateToday", lateToday);
        stats.put("attendanceRateToday", totalEmployees > 0 ? 
                (presentToday * 100.0 / totalEmployees) : 0);
        
        // Task Statistics
        List<Task> tasks = taskRepository.findAll();
        long totalTasks = tasks.size();
        long completedTasks = tasks.stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .count();
        long overdueTasks = tasks.stream()
                .filter(t -> t.getDueDate() != null && 
                           t.getDueDate().isBefore(LocalDate.now()) && 
                           !"COMPLETED".equals(t.getStatus()))
                .count();
        
        stats.put("totalTasks", totalTasks);
        stats.put("completedTasks", completedTasks);
        stats.put("overdueTasks", overdueTasks);
        stats.put("completionRate", totalTasks > 0 ? 
                (completedTasks * 100.0 / totalTasks) : 0);
        
        // Upcoming Events
        List<Map<String, Object>> upcomingEvents = new ArrayList<>();
        
        // Birthdays in next 30 days
        List<Employee> upcomingBirthdays = employees.stream()
                .filter(e -> e.getDateOfBirth() != null)
                .filter(e -> {
                    LocalDate birthdayThisYear = e.getDateOfBirth().withYear(LocalDate.now().getYear());
                    return !birthdayThisYear.isBefore(LocalDate.now()) && 
                           !birthdayThisYear.isAfter(LocalDate.now().plusDays(30));
                })
                .limit(5)
                .collect(Collectors.toList());
        
        upcomingBirthdays.forEach(e -> {
            Map<String, Object> event = new HashMap<>();
            event.put("type", "BIRTHDAY");
            event.put("title", e.getFirstName() + " " + e.getLastName() + "'s Birthday");
            event.put("date", e.getDateOfBirth().withYear(LocalDate.now().getYear()));
            event.put("employeeId", e.getEmployeeId());
            upcomingEvents.add(event);
        });
        
        // Contract ending in next 30 days
        List<Employee> endingContracts = employees.stream()
                .filter(e -> e.getContractEndDate() != null)
                .filter(e -> !e.getContractEndDate().isBefore(LocalDate.now()) && 
                           !e.getContractEndDate().isAfter(LocalDate.now().plusDays(30)))
                .limit(5)
                .collect(Collectors.toList());
        
        endingContracts.forEach(e -> {
            Map<String, Object> event = new HashMap<>();
            event.put("type", "CONTRACT_END");
            event.put("title", e.getFirstName() + " " + e.getLastName() + "'s Contract Ends");
            event.put("date", e.getContractEndDate());
            event.put("employeeId", e.getEmployeeId());
            upcomingEvents.add(event);
        });
        
        stats.put("upcomingEvents", upcomingEvents);
        
        // Performance Summary
        List<PerformanceReview> recentReviews = performanceReviewRepository
                .findTop5ByOrderByReviewDateDesc();
        stats.put("recentReviews", recentReviews);
        
        return stats;
    }
    
    // Attendance Analytics
    public Map<String, Object> getAttendanceAnalytics(String period) {
        Map<String, Object> analytics = new HashMap<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate;
        
        switch (period.toUpperCase()) {
            case "WEEKLY":
                startDate = endDate.minusDays(7);
                break;
            case "MONTHLY":
                startDate = endDate.minusDays(30);
                break;
            case "YEARLY":
                startDate = endDate.minusDays(365);
                break;
            default:
                startDate = endDate.minusDays(30);
        }
        
        // Get attendance data for period
        List<Attendance> attendanceList = attendanceRepository
                .findByDateBetween(startDate, endDate);
        
        // Daily attendance trend
        Map<LocalDate, Map<String, Long>> dailyTrend = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            LocalDate finalDate = date;
            Map<String, Long> dayStats = new HashMap<>();
            dayStats.put("PRESENT", attendanceList.stream()
                    .filter(a -> a.getDate().equals(finalDate) && "PRESENT".equals(a.getStatus()))
                    .count());
            dayStats.put("ABSENT", attendanceList.stream()
                    .filter(a -> a.getDate().equals(finalDate) && "ABSENT".equals(a.getStatus()))
                    .count());
            dayStats.put("LATE", attendanceList.stream()
                    .filter(a -> a.getDate().equals(finalDate) && "LATE".equals(a.getStatus()))
                    .count());
            dailyTrend.put(date, dayStats);
        }
        
        analytics.put("dailyTrend", dailyTrend);
        
        // Department-wise attendance
        List<Employee> employees = employeeRepository.findAll();
        Map<String, Map<String, Long>> departmentAttendance = new HashMap<>();
        
        employees.forEach(employee -> {
            String dept = employee.getDepartment();
            if (!departmentAttendance.containsKey(dept)) {
                departmentAttendance.put(dept, new HashMap<>());
            }
            
            Map<String, Long> deptStats = departmentAttendance.get(dept);
            long presentDays = attendanceList.stream()
                    .filter(a -> a.getEmployeeId().equals(employee.getEmployeeId()) && 
                               "PRESENT".equals(a.getStatus()))
                    .count();
            long totalDays = attendanceList.stream()
                    .filter(a -> a.getEmployeeId().equals(employee.getEmployeeId()))
                    .count();
            
            deptStats.put("present", deptStats.getOrDefault("present", 0L) + presentDays);
            deptStats.put("total", deptStats.getOrDefault("total", 0L) + totalDays);
        });
        
        // Calculate percentages
        Map<String, Double> departmentAttendanceRate = new HashMap<>();
        departmentAttendance.forEach((dept, stats) -> {
            double rate = stats.get("total") > 0 ? 
                    (stats.get("present") * 100.0 / stats.get("total")) : 0;
            departmentAttendanceRate.put(dept, rate);
        });
        
        analytics.put("departmentAttendanceRate", departmentAttendanceRate);
        
        // Top performers (attendance)
        Map<String, Long> employeeAttendanceCount = attendanceList.stream()
                .filter(a -> "PRESENT".equals(a.getStatus()))
                .collect(Collectors.groupingBy(Attendance::getEmployeeId, Collectors.counting()));
        
        List<Map<String, Object>> topPerformers = employeeAttendanceCount.entrySet().stream()
                .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
                .limit(10)
                .map(entry -> {
                    Map<String, Object> performer = new HashMap<>();
                    Employee emp = employeeRepository.findByEmployeeId(entry.getKey())
                            .orElse(null);
                    performer.put("employeeId", entry.getKey());
                    performer.put("name", emp != null ? 
                            emp.getFirstName() + " " + emp.getLastName() : "Unknown");
                    performer.put("presentDays", entry.getValue());
                    performer.put("department", emp != null ? emp.getDepartment() : "Unknown");
                    return performer;
                })
                .collect(Collectors.toList());
        
        analytics.put("topPerformers", topPerformers);
        
        // Attendance summary
        long totalPresent = attendanceList.stream()
                .filter(a -> "PRESENT".equals(a.getStatus()))
                .count();
        long totalAbsent = attendanceList.stream()
                .filter(a -> "ABSENT".equals(a.getStatus()))
                .count();
        long totalLate = attendanceList.stream()
                .filter(a -> "LATE".equals(a.getStatus()))
                .count();
        
        analytics.put("totalPresent", totalPresent);
        analytics.put("totalAbsent", totalAbsent);
        analytics.put("totalLate", totalLate);
        analytics.put("attendanceRate", attendanceList.size() > 0 ? 
                (totalPresent * 100.0 / attendanceList.size()) : 0);
        
        return analytics;
    }
    
    // Employee Performance Analytics
    public Map<String, Object> getPerformanceAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        
        List<PerformanceReview> reviews = performanceReviewRepository.findAll();
        
        // Overall performance distribution
        Map<String, Long> performanceDistribution = new HashMap<>();
        performanceDistribution.put("EXCELLENT", reviews.stream()
                .filter(r -> r.getOverallRating() != null && r.getOverallRating() >= 4.5)
                .count());
        performanceDistribution.put("GOOD", reviews.stream()
                .filter(r -> r.getOverallRating() != null && 
                           r.getOverallRating() >= 3.5 && r.getOverallRating() < 4.5)
                .count());
        performanceDistribution.put("AVERAGE", reviews.stream()
                .filter(r -> r.getOverallRating() != null && 
                           r.getOverallRating() >= 2.5 && r.getOverallRating() < 3.5)
                .count());
        performanceDistribution.put("NEEDS_IMPROVEMENT", reviews.stream()
                .filter(r -> r.getOverallRating() != null && r.getOverallRating() < 2.5)
                .count());
        
        analytics.put("performanceDistribution", performanceDistribution);
        
        // Department-wise performance
        Map<String, List<Double>> deptRatings = new HashMap<>();
        reviews.forEach(review -> {
            Employee emp = employeeRepository.findByEmployeeId(review.getEmployeeId()).orElse(null);
            if (emp != null && emp.getDepartment() != null && review.getOverallRating() != null) {
                deptRatings.computeIfAbsent(emp.getDepartment(), k -> new ArrayList<>())
                        .add(review.getOverallRating());
            }
        });
        
        Map<String, Double> deptAverageRating = new HashMap<>();
        deptRatings.forEach((dept, ratings) -> {
            double avg = ratings.stream().mapToDouble(Double::doubleValue).average().orElse(0);
            deptAverageRating.put(dept, avg);
        });
        
        analytics.put("departmentPerformance", deptAverageRating);
        
        // Top performers (performance)
        List<Map<String, Object>> topPerformers = reviews.stream()
                .filter(r -> r.getOverallRating() != null)
                .sorted((r1, r2) -> Double.compare(r2.getOverallRating(), r1.getOverallRating()))
                .limit(10)
                .map(review -> {
                    Map<String, Object> performer = new HashMap<>();
                    Employee emp = employeeRepository.findByEmployeeId(review.getEmployeeId())
                            .orElse(null);
                    performer.put("employeeId", review.getEmployeeId());
                    performer.put("name", emp != null ? 
                            emp.getFirstName() + " " + emp.getLastName() : "Unknown");
                    performer.put("rating", review.getOverallRating());
                    performer.put("department", emp != null ? emp.getDepartment() : "Unknown");
                    performer.put("reviewDate", review.getReviewDate());
                    return performer;
                })
                .collect(Collectors.toList());
        
        analytics.put("topPerformers", topPerformers);
        
        // Skill gap analysis
        Map<String, Double> skillAverages = new HashMap<>();
        if (!reviews.isEmpty()) {
            skillAverages.put("qualityOfWork", reviews.stream()
                    .filter(r -> r.getQualityOfWork() != null)
                    .mapToDouble(PerformanceReview::getQualityOfWork)
                    .average().orElse(0));
            skillAverages.put("productivity", reviews.stream()
                    .filter(r -> r.getProductivity() != null)
                    .mapToDouble(PerformanceReview::getProductivity)
                    .average().orElse(0));
            skillAverages.put("teamwork", reviews.stream()
                    .filter(r -> r.getTeamwork() != null)
                    .mapToDouble(PerformanceReview::getTeamwork)
                    .average().orElse(0));
            skillAverages.put("communication", reviews.stream()
                    .filter(r -> r.getCommunication() != null)
                    .mapToDouble(PerformanceReview::getCommunication)
                    .average().orElse(0));
        }
        
        analytics.put("skillAverages", skillAverages);
        
        return analytics;
    }
    
    // Task Analytics
    public Map<String, Object> getTaskAnalytics(String employeeId, String period) {
        Map<String, Object> analytics = new HashMap<>();
        
        LocalDate endDate = LocalDate.now();
        LocalDate startDate;
        
        switch (period.toUpperCase()) {
            case "WEEKLY":
                startDate = endDate.minusDays(7);
                break;
            case "MONTHLY":
                startDate = endDate.minusDays(30);
                break;
            case "YEARLY":
                startDate = endDate.minusDays(365);
                break;
            default:
                startDate = endDate.minusDays(30);
        }
        
        List<Task> tasks;
        if (employeeId != null && !employeeId.isEmpty()) {
            tasks = taskRepository.findByEmployeeIdAndCreatedAtBetween(
                    employeeId, startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        } else {
            tasks = taskRepository.findByCreatedAtBetween(
                    startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
        }
        
        // Task status distribution
        Map<String, Long> statusDistribution = tasks.stream()
                .collect(Collectors.groupingBy(Task::getStatus, Collectors.counting()));
        analytics.put("statusDistribution", statusDistribution);
        
        // Priority distribution
        Map<String, Long> priorityDistribution = tasks.stream()
                .collect(Collectors.groupingBy(Task::getPriority, Collectors.counting()));
        analytics.put("priorityDistribution", priorityDistribution);
        
        // Completion rate
        long totalTasks = tasks.size();
        long completedTasks = tasks.stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .count();
        double completionRate = totalTasks > 0 ? (completedTasks * 100.0 / totalTasks) : 0;
        
        analytics.put("totalTasks", totalTasks);
        analytics.put("completedTasks", completedTasks);
        analytics.put("completionRate", completionRate);
        
        // Overdue tasks
        long overdueTasks = tasks.stream()
                .filter(t -> t.getDueDate() != null && 
                           t.getDueDate().isBefore(LocalDate.now()) && 
                           !"COMPLETED".equals(t.getStatus()))
                .count();
        analytics.put("overdueTasks", overdueTasks);
        
        // Average completion time
        OptionalDouble avgCompletionTime = tasks.stream()
                .filter(t -> t.getCompletionDate() != null && t.getStartDate() != null)
                .mapToLong(t -> ChronoUnit.DAYS.between(t.getStartDate(), t.getCompletionDate()))
                .average();
        
        analytics.put("avgCompletionDays", avgCompletionTime.orElse(0));
        
        // Employee productivity (if employee specific)
        if (employeeId != null && !employeeId.isEmpty()) {
            Map<String, Object> productivity = new HashMap<>();
            
            // Tasks completed per week
            Map<String, Long> weeklyCompletion = new HashMap<>();
            tasks.stream()
                    .filter(t -> "COMPLETED".equals(t.getStatus()) && t.getCompletionDate() != null)
                    .forEach(t -> {
                        String week = t.getCompletionDate().getYear() + "-W" + 
                                String.format("%02d", (t.getCompletionDate().getDayOfYear() - 1) / 7 + 1);
                        weeklyCompletion.put(week, weeklyCompletion.getOrDefault(week, 0L) + 1);
                    });
            
            productivity.put("weeklyCompletion", weeklyCompletion);
            
            // Time spent on tasks
            Double totalHours = tasks.stream()
                    .filter(t -> t.getActualHours() != null)
                    .mapToDouble(Task::getActualHours)
                    .sum();
            productivity.put("totalHoursSpent", totalHours);
            
            analytics.put("productivity", productivity);
        }
        
        return analytics;
    }
    
    // Payroll Analytics
    public Map<String, Object> getPayrollAnalytics(YearMonth yearMonth) {
        Map<String, Object> analytics = new HashMap<>();
        
        List<Payroll> payrolls;
        if (yearMonth != null) {
            payrolls = payrollRepository.findByPayMonth(yearMonth);
        } else {
            payrolls = payrollRepository.findTop12ByOrderByPayMonthDesc();
        }
        
        // Monthly payroll trend
        Map<String, Double> monthlyPayroll = new TreeMap<>();
        payrolls.forEach(p -> {
            String month = p.getPayMonth().toString();
            monthlyPayroll.put(month, p.getNetSalary());
        });
        
        analytics.put("monthlyPayroll", monthlyPayroll);
        
        // Department-wise payroll
        Map<String, Double> deptPayroll = new HashMap<>();
        payrolls.forEach(p -> {
            Employee emp = employeeRepository.findByEmployeeId(p.getEmployeeId()).orElse(null);
            if (emp != null && emp.getDepartment() != null) {
                String dept = emp.getDepartment();
                deptPayroll.put(dept, deptPayroll.getOrDefault(dept, 0.0) + p.getNetSalary());
            }
        });
        
        analytics.put("departmentPayroll", deptPayroll);
        
        // Payroll summary
        double totalNetSalary = payrolls.stream()
                .mapToDouble(Payroll::getNetSalary)
                .sum();
        double totalGrossSalary = payrolls.stream()
                .mapToDouble(Payroll::getGrossSalary)
                .sum();
        double totalDeductions = payrolls.stream()
                .mapToDouble(Payroll::getTotalDeductions)
                .sum();
        
        analytics.put("totalNetSalary", totalNetSalary);
        analytics.put("totalGrossSalary", totalGrossSalary);
        analytics.put("totalDeductions", totalDeductions);
        analytics.put("avgSalary", payrolls.size() > 0 ? totalNetSalary / payrolls.size() : 0);
        
        return analytics;
    }
    
    // Time Tracking Analytics
    public Map<String, Object> getTimeTrackingAnalytics(String period) {
        Map<String, Object> analytics = new HashMap<>();
        
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = switch (period.toUpperCase()) {
            case "WEEKLY" -> endDate.minusDays(7);
            case "MONTHLY" -> endDate.minusDays(30);
            case "YEARLY" -> endDate.minusDays(365);
            default -> endDate.minusDays(30);
        };
        
        List<TimeTracking> timeEntries = timeTrackingRepository
                .findByDateBetween(startDate, endDate);
        
        // Daily time tracking
        Map<LocalDate, Double> dailyHours = new TreeMap<>();
        timeEntries.forEach(entry -> {
            double hours = entry.getDurationMinutes() != null ? 
                    entry.getDurationMinutes() / 60.0 : 0;
            dailyHours.put(entry.getDate(), 
                    dailyHours.getOrDefault(entry.getDate(), 0.0) + hours);
        });
        
        analytics.put("dailyHours", dailyHours);
        
        // Activity type distribution
        Map<String, Double> activityDistribution = new HashMap<>();
        timeEntries.forEach(entry -> {
            double hours = entry.getDurationMinutes() != null ? 
                    entry.getDurationMinutes() / 60.0 : 0;
            activityDistribution.put(entry.getActivityType(),
                    activityDistribution.getOrDefault(entry.getActivityType(), 0.0) + hours);
        });
        
        analytics.put("activityDistribution", activityDistribution);
        
        // Billable vs Non-billable
        double billableHours = timeEntries.stream()
                .filter(TimeTracking::getBillable)
                .mapToDouble(t -> t.getDurationMinutes() != null ? 
                        t.getDurationMinutes() / 60.0 : 0)
                .sum();
        double nonBillableHours = timeEntries.stream()
                .filter(t -> !t.getBillable())
                .mapToDouble(t -> t.getDurationMinutes() != null ? 
                        t.getDurationMinutes() / 60.0 : 0)
                .sum();
        
        analytics.put("billableHours", billableHours);
        analytics.put("nonBillableHours", nonBillableHours);
        analytics.put("billablePercentage", (billableHours + nonBillableHours) > 0 ? 
                (billableHours * 100.0 / (billableHours + nonBillableHours)) : 0);
        
        // Top time-consuming projects
        Map<String, Double> projectHours = new HashMap<>();
        timeEntries.forEach(entry -> {
            if (entry.getProjectId() != null) {
                double hours = entry.getDurationMinutes() != null ? 
                        entry.getDurationMinutes() / 60.0 : 0;
                projectHours.put(entry.getProjectId(),
                        projectHours.getOrDefault(entry.getProjectId(), 0.0) + hours);
            }
        });
        
        analytics.put("projectHours", projectHours);
        
        return analytics;
    }
    
    // Generate Reports
    public Map<String, Object> generateReport(String reportType, Map<String, String> filters) {
        Map<String, Object> report = new HashMap<>();
        
        switch (reportType.toUpperCase()) {
            case "ATTENDANCE_SUMMARY":
                report = generateAttendanceSummaryReport(filters);
                break;
            case "PAYROLL_SUMMARY":
                report = generatePayrollSummaryReport(filters);
                break;
            case "PERFORMANCE_SUMMARY":
                report = generatePerformanceSummaryReport(filters);
                break;
            case "TASK_SUMMARY":
                report = generateTaskSummaryReport(filters);
                break;
            case "EMPLOYEE_DEMOGRAPHICS":
                report = generateEmployeeDemographicsReport(filters);
                break;
            default:
                report.put("error", "Unknown report type");
        }
        
        report.put("generatedAt", LocalDateTime.now());
        report.put("reportType", reportType);
        report.put("filters", filters);
        
        return report;
    }
    
    private Map<String, Object> generateAttendanceSummaryReport(Map<String, String> filters) {
        Map<String, Object> report = new HashMap<>();
        
        LocalDate startDate = filters.containsKey("startDate") ? 
                LocalDate.parse(filters.get("startDate")) : LocalDate.now().minusDays(30);
        LocalDate endDate = filters.containsKey("endDate") ? 
                LocalDate.parse(filters.get("endDate")) : LocalDate.now();
        String department = filters.get("department");
        
        List<Attendance> attendanceList;
        if (department != null && !department.isEmpty()) {
            // Get employees in department
            List<String> employeeIds = employeeRepository.findByDepartment(department)
                    .stream()
                    .map(Employee::getEmployeeId)
                    .collect(Collectors.toList());
            attendanceList = attendanceRepository.findByEmployeeIdInAndDateBetween(
                    employeeIds, startDate, endDate);
        } else {
            attendanceList = attendanceRepository.findByDateBetween(startDate, endDate);
        }
        
        // Summary statistics
        long totalDays = attendanceList.size();
        long presentDays = attendanceList.stream()
                .filter(a -> "PRESENT".equals(a.getStatus()))
                .count();
        long absentDays = attendanceList.stream()
                .filter(a -> "ABSENT".equals(a.getStatus()))
                .count();
        long lateDays = attendanceList.stream()
                .filter(a -> "LATE".equals(a.getStatus()))
                .count();
        
        report.put("startDate", startDate);
        report.put("endDate", endDate);
        report.put("totalDays", totalDays);
        report.put("presentDays", presentDays);
        report.put("absentDays", absentDays);
        report.put("lateDays", lateDays);
        report.put("attendanceRate", totalDays > 0 ? (presentDays * 100.0 / totalDays) : 0);
        
        // Employee-wise breakdown
        Map<String, Map<String, Object>> employeeBreakdown = new HashMap<>();
        attendanceList.stream()
                .collect(Collectors.groupingBy(Attendance::getEmployeeId))
                .forEach((empId, empAttendance) -> {
                    Map<String, Object> empStats = new HashMap<>();
                    Employee emp = employeeRepository.findByEmployeeId(empId).orElse(null);
                    
                    empStats.put("name", emp != null ? 
                            emp.getFirstName() + " " + emp.getLastName() : "Unknown");
                    empStats.put("department", emp != null ? emp.getDepartment() : "Unknown");
                    empStats.put("presentDays", empAttendance.stream()
                            .filter(a -> "PRESENT".equals(a.getStatus()))
                            .count());
                    empStats.put("absentDays", empAttendance.stream()
                            .filter(a -> "ABSENT".equals(a.getStatus()))
                            .count());
                    empStats.put("lateDays", empAttendance.stream()
                            .filter(a -> "LATE".equals(a.getStatus()))
                            .count());
                    empStats.put("totalDays", empAttendance.size());
                    
                    employeeBreakdown.put(empId, empStats);
                });
        
        report.put("employeeBreakdown", employeeBreakdown);
        
        return report;
    }
    
    private Map<String, Object> generatePayrollSummaryReport(Map<String, String> filters) {
        // Similar implementation for payroll reports
        return new HashMap<>();
    }
    
    private Map<String, Object> generatePerformanceSummaryReport(Map<String, String> filters) {
        // Similar implementation for performance reports
        return new HashMap<>();
    }
    
    private Map<String, Object> generateTaskSummaryReport(Map<String, String> filters) {
        // Similar implementation for task reports
        return new HashMap<>();
    }
    
    private Map<String, Object> generateEmployeeDemographicsReport(Map<String, String> filters) {
        Map<String, Object> report = new HashMap<>();
        
        List<Employee> employees = employeeRepository.findAll();
        
        // Age distribution
        Map<String, Long> ageDistribution = employees.stream()
                .filter(e -> e.getDateOfBirth() != null)
                .collect(Collectors.groupingBy(e -> {
                    int age = LocalDate.now().getYear() - e.getDateOfBirth().getYear();
                    if (age < 25) return "18-24";
                    else if (age < 35) return "25-34";
                    else if (age < 45) return "35-44";
                    else if (age < 55) return "45-54";
                    else return "55+";
                }, Collectors.counting()));
        
        report.put("ageDistribution", ageDistribution);
        
        // Department distribution
        Map<String, Long> deptDistribution = employees.stream()
                .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()));
        
        report.put("departmentDistribution", deptDistribution);
        
        // Employment type distribution
        Map<String, Long> employmentTypeDistribution = employees.stream()
                .collect(Collectors.groupingBy(Employee::getEmploymentType, Collectors.counting()));
        
        report.put("employmentTypeDistribution", employmentTypeDistribution);
        
        // Gender distribution (if available)
        // Location distribution
        Map<String, Long> locationDistribution = employees.stream()
                .collect(Collectors.groupingBy(Employee::getWorkLocation, Collectors.counting()));
        
        report.put("locationDistribution", locationDistribution);
        
        // Tenure distribution
        Map<String, Long> tenureDistribution = employees.stream()
                .filter(e -> e.getHireDate() != null)
                .collect(Collectors.groupingBy(e -> {
                    long months = ChronoUnit.MONTHS.between(e.getHireDate(), LocalDate.now());
                    if (months < 6) return "0-6 months";
                    else if (months < 12) return "6-12 months";
                    else if (months < 24) return "1-2 years";
                    else if (months < 60) return "2-5 years";
                    else return "5+ years";
                }, Collectors.counting()));
        
        report.put("tenureDistribution", tenureDistribution);
        
        return report;
    }
}