package com.employeemanagement.repository;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.Payroll;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll, Long> {

    List<Payroll> findByEmployeeId(String employeeId);

    List<Payroll> findByPayMonth(YearMonth payMonth);

    Optional<Payroll> findByPayrollId(String payrollId);

    Optional<Payroll> findByPayMonthAndEmployeeId(YearMonth payMonth, String employeeId);

    List<Payroll> findByPayMonthAndEmployeeIdIn(YearMonth payMonth, List<String> employeeIds);

    List<Payroll> findByPayMonthBetween(YearMonth startMonth, YearMonth endMonth);

    List<Payroll> findByEmployeeIdAndPayMonthBetween(String employeeId, YearMonth startMonth, YearMonth endMonth);

    @Query("SELECT p FROM Payroll p WHERE p.payMonth = :payMonth AND p.payrollStatus = :status")
    List<Payroll> findByPayMonthAndStatus(@Param("payMonth") YearMonth payMonth,
            @Param("status") String status);

    @Query("SELECT p FROM Payroll p WHERE p.employeeId IN :employeeIds AND p.payMonth = :payMonth")
    List<Payroll> findByEmployeeIdsAndPayMonth(@Param("employeeIds") List<String> employeeIds,
            @Param("payMonth") YearMonth payMonth);

    // FIXED: Use native query for LIMIT
    @Query(value = "SELECT * FROM payrolls ORDER BY pay_month DESC LIMIT :limit", nativeQuery = true)
    List<Payroll> findTopByOrderByPayMonthDesc(@Param("limit") int limit);

    // FIXED: Remove or fix this method - Spring Data JPA might have issues with
    // YearMonth in ORDER BY
    // Option A: Use native query
    @Query(value = "SELECT * FROM payrolls ORDER BY pay_month DESC LIMIT 12", nativeQuery = true)
    List<Payroll> findTop12ByOrderByPayMonthDesc();

    // Option B: Use the method above with limit 12
    default List<Payroll> findTop12ByOrderByPayMonthDescDefault() {
        return findTopByOrderByPayMonthDesc(12);
    }

    // Also add this method for convenience
    @Query(value = "SELECT * FROM payrolls ORDER BY pay_month DESC LIMIT 12", nativeQuery = true)
    List<Payroll> findTop12Payrolls();
}