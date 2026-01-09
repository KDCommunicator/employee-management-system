package com.employeemanagement.service;

import com.employeemanagement.model.Task;
import com.employeemanagement.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TaskService {
    
    @Autowired
    private TaskRepository taskRepository;
    
    public List<Task> getTasks(String employeeId, String status, String priority) {
        if (employeeId != null && !employeeId.isEmpty()) {
            if (status != null && priority != null) {
                return taskRepository.findByEmployeeIdAndStatusAndPriority(employeeId, status, priority);
            } else if (status != null) {
                return taskRepository.findByEmployeeIdAndStatus(employeeId, status);
            } else if (priority != null) {
                return taskRepository.findByEmployeeIdAndPriority(employeeId, priority);
            } else {
                return taskRepository.findByEmployeeId(employeeId);
            }
        } else if (status != null && priority != null) {
            return taskRepository.findByStatusAndPriority(status, priority);
        } else if (status != null) {
            return taskRepository.findByStatus(status);
        } else if (priority != null) {
            return taskRepository.findByPriority(priority);
        } else {
            return taskRepository.findAll();
        }
    }
    
    public Optional<Task> getTaskById(Long id) {
        return taskRepository.findById(id);
    }
    
    public Task createTask(Task task) {
        if (task.getTaskId() == null) {
            task.setTaskId("TASK" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        return taskRepository.save(task);
    }
    
    public Task updateTask(Long id, Task taskDetails) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setTitle(taskDetails.getTitle());
                    task.setDescription(taskDetails.getDescription());
                    task.setStatus(taskDetails.getStatus());
                    task.setPriority(taskDetails.getPriority());
                    task.setProgressPercentage(taskDetails.getProgressPercentage());
                    task.setDueDate(taskDetails.getDueDate());
                    task.setEstimatedHours(taskDetails.getEstimatedHours());
                    task.setActualHours(taskDetails.getActualHours());
                    task.setUpdatedAt(LocalDateTime.now());
                    
                    if (task.getProgressPercentage() >= 100 && task.getCompletionDate() == null) {
                        task.setCompletionDate(LocalDate.now());
                        task.setStatus("COMPLETED");
                    }
                    
                    return taskRepository.save(task);
                })
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
    }
    
    public Task updateTaskStatus(Long id, String status, Integer progress) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setStatus(status);
                    if (progress != null) {
                        task.setProgressPercentage(progress);
                    }
                    task.setUpdatedAt(LocalDateTime.now());
                    
                    if (progress != null && progress >= 100) {
                        task.setCompletionDate(LocalDate.now());
                        task.setStatus("COMPLETED");
                    }
                    
                    return taskRepository.save(task);
                })
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
    }
    
    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }
    
    public List<Task> getTasksByEmployee(String employeeId) {
        return taskRepository.findByEmployeeId(employeeId);
    }
    
    public List<Task> getTasksByProject(String projectId) {
        return taskRepository.findByProjectId(projectId);
    }
    
    public Map<String, Object> getTaskDashboard(String employeeId) {
        Map<String, Object> dashboard = new HashMap<>();
        
        List<Task> tasks;
        if (employeeId != null && !employeeId.isEmpty()) {
            tasks = taskRepository.findByEmployeeId(employeeId);
        } else {
            tasks = taskRepository.findAll();
        }
        
        // Task statistics
        long totalTasks = tasks.size();
        long pendingTasks = tasks.stream()
                .filter(t -> "PENDING".equals(t.getStatus()))
                .count();
        long inProgressTasks = tasks.stream()
                .filter(t -> "IN_PROGRESS".equals(t.getStatus()))
                .count();
        long completedTasks = tasks.stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .count();
        long overdueTasks = tasks.stream()
                .filter(t -> t.getDueDate() != null && 
                           t.getDueDate().isBefore(LocalDate.now()) && 
                           !"COMPLETED".equals(t.getStatus()))
                .count();
        
        dashboard.put("totalTasks", totalTasks);
        dashboard.put("pendingTasks", pendingTasks);
        dashboard.put("inProgressTasks", inProgressTasks);
        dashboard.put("completedTasks", completedTasks);
        dashboard.put("overdueTasks", overdueTasks);
        dashboard.put("completionRate", totalTasks > 0 ? 
                (completedTasks * 100.0 / totalTasks) : 0);
        
        // Priority distribution
        Map<String, Long> priorityDistribution = tasks.stream()
                .collect(Collectors.groupingBy(Task::getPriority, Collectors.counting()));
        dashboard.put("priorityDistribution", priorityDistribution);
        
        // Recent tasks
        List<Task> recentTasks = tasks.stream()
                .sorted((t1, t2) -> t2.getCreatedAt().compareTo(t1.getCreatedAt()))
                .limit(10)
                .collect(Collectors.toList());
        dashboard.put("recentTasks", recentTasks);
        
        // Upcoming deadlines (next 7 days)
        List<Task> upcomingDeadlines = tasks.stream()
                .filter(t -> t.getDueDate() != null && 
                           !t.getDueDate().isBefore(LocalDate.now()) && 
                           t.getDueDate().isBefore(LocalDate.now().plusDays(7)) && 
                           !"COMPLETED".equals(t.getStatus()))
                .sorted(Comparator.comparing(Task::getDueDate))
                .limit(10)
                .collect(Collectors.toList());
        dashboard.put("upcomingDeadlines", upcomingDeadlines);
        
        return dashboard;
    }
}