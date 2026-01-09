package com.employeemanagement.controller;

import com.employeemanagement.model.Payroll;
import com.employeemanagement.service.PayrollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payroll")
@CrossOrigin(origins = "http://localhost:3000")
@PreAuthorize("hasAnyRole('ADMIN', 'HR')")
public class PayrollController {

    @Autowired
    private PayrollService payrollService;

    @GetMapping
    public ResponseEntity<List<Payroll>> getAllPayrolls(
            @RequestParam(required = false) String yearMonth,
            @RequestParam(required = false) String employeeId) {
        YearMonth ym = yearMonth != null ? YearMonth.parse(yearMonth) : null;
        return ResponseEntity.ok(payrollService.getPayrolls(ym, employeeId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payroll> getPayrollById(@PathVariable Long id) {
        return payrollService.getPayrollById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/generate")
    public ResponseEntity<List<Payroll>> generatePayroll(
            @RequestParam String month,
            @RequestParam(required = false) List<String> employeeIds) {
        YearMonth ym = YearMonth.parse(month);
        return ResponseEntity.ok(payrollService.generatePayroll(ym, employeeIds));
    }

    @PostMapping
    public ResponseEntity<Payroll> createPayroll(@RequestBody Payroll payroll) {
        return ResponseEntity.ok(payrollService.createPayroll(payroll));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Payroll> updatePayroll(@PathVariable Long id, @RequestBody Payroll payroll) {
        return ResponseEntity.ok(payrollService.updatePayroll(id, payroll));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Payroll> updatePayrollStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return ResponseEntity.ok(payrollService.updatePayrollStatus(id, status));
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Payroll>> getEmployeePayrolls(@PathVariable String employeeId) {
        return ResponseEntity.ok(payrollService.getEmployeePayrolls(employeeId));
    }

    @GetMapping("/payslip/{id}")
    public ResponseEntity<Map<String, Object>> generatePayslip(@PathVariable Long id) {
        return ResponseEntity.ok(payrollService.generatePayslip(id));
    }

    @GetMapping("/summary/{month}")
    public ResponseEntity<Map<String, Object>> getPayrollSummary(@PathVariable String month) {
        YearMonth ym = YearMonth.parse(month);
        return ResponseEntity.ok(payrollService.getPayrollSummary(ym));
    }
}