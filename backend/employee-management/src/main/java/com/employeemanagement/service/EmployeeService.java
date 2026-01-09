package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull; // ← CORRECT IMPORT
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Employee;
import com.employeemanagement.repository.EmployeeRepository;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // Get by employee ID (String)
    public Optional<Employee> getEmployeeByEmployeeId(String employeeId) {
        return employeeRepository.findByEmployeeId(employeeId);
    }

    // Get by database ID (Long) - FIXED
    public Optional<Employee> getEmployee(@NonNull Long id) {
        return employeeRepository.findById(id);
    }

    public Employee createEmployee(Employee employee) {
        // Generate employee ID if not provided
        if (employee.getEmployeeId() == null || employee.getEmployeeId().isEmpty()) {
            String employeeId = "EMP" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
            employee.setEmployeeId(employeeId);
        }

        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());

        if (employee.getStatus() == null) {
            employee.setStatus("ACTIVE");
        }

        return employeeRepository.save(employee);
    }

    // Update by employee ID (String)
    public Employee updateEmployeeByEmployeeId(String employeeId, Employee employeeDetails) {
        return employeeRepository.findByEmployeeId(employeeId)
                .map(employee -> {
                    // Update basic info
                    if (employeeDetails.getFirstName() != null) {
                        employee.setFirstName(employeeDetails.getFirstName());
                    }
                    if (employeeDetails.getLastName() != null) {
                        employee.setLastName(employeeDetails.getLastName());
                    }
                    if (employeeDetails.getEmail() != null) {
                        employee.setEmail(employeeDetails.getEmail());
                    }
                    if (employeeDetails.getPhone() != null) {
                        employee.setPhone(employeeDetails.getPhone());
                    }
                    if (employeeDetails.getDepartment() != null) {
                        employee.setDepartment(employeeDetails.getDepartment());
                    }
                    if (employeeDetails.getJobTitle() != null) {
                        employee.setJobTitle(employeeDetails.getJobTitle());
                    }
                    if (employeeDetails.getSalary() != null) {
                        employee.setSalary(employeeDetails.getSalary());
                    }
                    if (employeeDetails.getStatus() != null) {
                        employee.setStatus(employeeDetails.getStatus());
                    }

                    // Update additional fields
                    if (employeeDetails.getDateOfBirth() != null) {
                        employee.setDateOfBirth(employeeDetails.getDateOfBirth());
                    }
                    if (employeeDetails.getGender() != null) {
                        employee.setGender(employeeDetails.getGender());
                    }
                    if (employeeDetails.getEmploymentType() != null) {
                        employee.setEmploymentType(employeeDetails.getEmploymentType());
                    }
                    if (employeeDetails.getHireDate() != null) {
                        employee.setHireDate(employeeDetails.getHireDate());
                    }
                    if (employeeDetails.getContractEndDate() != null) {
                        employee.setContractEndDate(employeeDetails.getContractEndDate());
                    }
                    if (employeeDetails.getWorkLocation() != null) {
                        employee.setWorkLocation(employeeDetails.getWorkLocation());
                    }

                    employee.setUpdatedAt(LocalDateTime.now());
                    return employeeRepository.save(employee);
                })
                .orElseThrow(() -> new RuntimeException("Employee not found with employeeId: " + employeeId));
    }

    // Delete by employee ID (String)
    public void deleteEmployeeByEmployeeId(String employeeId) {
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with employeeId: " + employeeId));
        employeeRepository.delete(employee);
    }

    // Delete by database ID (Long) - FIXED
    public void deleteEmployee(@NonNull Long id) {
        employeeRepository.deleteById(id);
    }

    public List<Employee> getEmployeesByDepartment(String department) {
        return employeeRepository.findByDepartment(department);
    }

    public List<Employee> getEmployeesByStatus(String status) {
        return employeeRepository.findByStatus(status);
    }

    public List<Employee> searchEmployees(String keyword) {
        return employeeRepository.searchEmployees(keyword);
    }

    public long countEmployees() {
        return employeeRepository.count();
    }

    public long countEmployeesByDepartment(String department) {
        return employeeRepository.findByDepartment(department).size();
    }

    public boolean employeeExists(String employeeId) {
        return employeeRepository.findByEmployeeId(employeeId).isPresent();
    }

    public boolean emailExists(String email) {
        return employeeRepository.findByEmail(email).isPresent();
    }

    // Additional methods using your repository
    public List<Employee> getEmployeesByEmploymentType(String employmentType) {
        return employeeRepository.findByEmploymentType(employmentType);
    }

    public List<Employee> getEmployeesByWorkLocation(String workLocation) {
        return employeeRepository.findByWorkLocation(workLocation);
    }

    public List<Employee> getEmployeesWithContractsEnding(LocalDate startDate, LocalDate endDate) {
        return employeeRepository.findEmployeesWithContractEnding(startDate, endDate);
    }

    public List<Employee> getEmployeesWithBirthdaysThisMonth(int month) {
        return employeeRepository.findByBirthMonth(month);
    }

    public List<Object[]> getDepartmentStatistics() {
        return employeeRepository.countActiveEmployeesByDepartment();
    }
}