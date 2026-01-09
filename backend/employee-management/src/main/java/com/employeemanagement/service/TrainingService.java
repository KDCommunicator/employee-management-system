package com.employeemanagement.service;

import com.employeemanagement.model.*;
import com.employeemanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TrainingService {
    
    @Autowired
    private TrainingRepository trainingRepository;
    
    @Autowired
    private TrainingParticipantRepository participantRepository;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    public List<Training> getAllTrainings() {
        return trainingRepository.findAll();
    }
    
    public Optional<Training> getTrainingById(Long id) {
        return trainingRepository.findById(id);
    }
    
    public Training createTraining(Training training) {
        if (training.getTrainingId() == null) {
            training.setTrainingId("TRAIN" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        training.setCreatedAt(LocalDateTime.now());
        training.setUpdatedAt(LocalDateTime.now());
        return trainingRepository.save(training);
    }
    
    public Training updateTraining(Long id, Training trainingDetails) {
        return trainingRepository.findById(id)
                .map(training -> {
                    training.setTitle(trainingDetails.getTitle());
                    training.setDescription(trainingDetails.getDescription());
                    training.setTrainingType(trainingDetails.getTrainingType());
                    training.setCategory(trainingDetails.getCategory());
                    training.setStartDate(trainingDetails.getStartDate());
                    training.setEndDate(trainingDetails.getEndDate());
                    training.setDurationHours(trainingDetails.getDurationHours());
                    training.setLocation(trainingDetails.getLocation());
                    training.setMaxParticipants(trainingDetails.getMaxParticipants());
                    training.setStatus(trainingDetails.getStatus());
                    training.setCost(trainingDetails.getCost());
                    training.setBudgetApproved(trainingDetails.getBudgetApproved());
                    training.setUpdatedAt(LocalDateTime.now());
                    
                    return trainingRepository.save(training);
                })
                .orElseThrow(() -> new RuntimeException("Training not found with id: " + id));
    }
    
    public void deleteTraining(Long id) {
        trainingRepository.deleteById(id);
    }
    
    @Transactional
    public TrainingParticipant registerParticipant(Long trainingId, String employeeId) {
        // Check if training exists and has capacity
        Training training = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new RuntimeException("Training not found"));
        
        if (training.getCurrentParticipants() >= training.getMaxParticipants()) {
            throw new RuntimeException("Training is full");
        }
        
        // Check if employee exists
        employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        
        // Check if already registered
        List<TrainingParticipant> existing = participantRepository
                .findByTrainingIdAndEmployeeId(trainingId, employeeId);
        
        if (!existing.isEmpty()) {
            throw new RuntimeException("Employee already registered for this training");
        }
        
        // Create participant record
        TrainingParticipant participant = new TrainingParticipant();
        participant.setTrainingId(trainingId);
        participant.setEmployeeId(employeeId);
        participant.setRegistrationDate(LocalDate.now());
        participant.setAttendanceStatus("REGISTERED");
        participant.setCompletionStatus("NOT_STARTED");
        participant.setCreatedAt(LocalDateTime.now());
        
        // Update training participant count
        training.setCurrentParticipants(training.getCurrentParticipants() + 1);
        trainingRepository.save(training);
        
        return participantRepository.save(participant);
    }
    
    @Transactional
    public TrainingParticipant updateParticipantStatus(Long participantId, String attendanceStatus, String completionStatus) {
        return participantRepository.findById(participantId)
                .map(participant -> {
                    if (attendanceStatus != null) {
                        participant.setAttendanceStatus(attendanceStatus);
                    }
                    if (completionStatus != null) {
                        participant.setCompletionStatus(completionStatus);
                        
                        // If completed, check if certificate should be issued
                        if ("COMPLETED".equals(completionStatus) && !participant.getCertificateIssued()) {
                            participant.setCertificateIssued(true);
                            participant.setCertificatePath("/certificates/" + participant.getId() + ".pdf");
                        }
                    }
                    return participantRepository.save(participant);
                })
                .orElseThrow(() -> new RuntimeException("Participant not found"));
    }
    
    public List<Training> getUpcomingTrainings() {
        return trainingRepository.findUpcomingTrainings();
    }
    
    public List<Training> getOngoingTrainings() {
        return trainingRepository.findOngoingTrainings();
    }
    
    public List<Training> getAvailableTrainings() {
        return trainingRepository.findAvailableTrainings();
    }
    
    public Map<String, Object> getTrainingAnalytics() {
        Map<String, Object> analytics = new HashMap<>();
        
        List<Training> trainings = trainingRepository.findAll();
        List<TrainingParticipant> participants = participantRepository.findAll();
        
        // Training statistics
        long totalTrainings = trainings.size();
        long completedTrainings = trainings.stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .count();
        long upcomingTrainings = trainings.stream()
                .filter(t -> "UPCOMING".equals(t.getStatus()))
                .count();
        long ongoingTrainings = trainings.stream()
                .filter(t -> "ONGOING".equals(t.getStatus()))
                .count();
        
        analytics.put("totalTrainings", totalTrainings);
        analytics.put("completedTrainings", completedTrainings);
        analytics.put("upcomingTrainings", upcomingTrainings);
        analytics.put("ongoingTrainings", ongoingTrainings);
        
        // Participation statistics
        long totalParticipants = participants.size();
        long completedParticipants = participants.stream()
                .filter(p -> "COMPLETED".equals(p.getCompletionStatus()))
                .count();
        long attendedParticipants = participants.stream()
                .filter(p -> "ATTENDED".equals(p.getAttendanceStatus()))
                .count();
        
        analytics.put("totalParticipants", totalParticipants);
        analytics.put("completedParticipants", completedParticipants);
        analytics.put("attendedParticipants", attendedParticipants);
        analytics.put("completionRate", totalParticipants > 0 ? 
                (completedParticipants * 100.0 / totalParticipants) : 0);
        
        // Training type distribution
        Map<String, Long> typeDistribution = trainings.stream()
                .collect(Collectors.groupingBy(Training::getTrainingType, Collectors.counting()));
        analytics.put("typeDistribution", typeDistribution);
        
        // Cost analysis
        double totalCost = trainings.stream()
                .filter(t -> t.getCost() != null)
                .mapToDouble(Training::getCost)
                .sum();
        double avgCostPerTraining = trainings.stream()
                .filter(t -> t.getCost() != null)
                .mapToDouble(Training::getCost)
                .average()
                .orElse(0);
        
        analytics.put("totalCost", totalCost);
        analytics.put("avgCostPerTraining", avgCostPerTraining);
        
        // Top training by participants
        Map<String, Long> trainingPopularity = new HashMap<>();
        participants.stream()
                .collect(Collectors.groupingBy(TrainingParticipant::getTrainingId, Collectors.counting()))
                .forEach((trainingId, count) -> {
                    trainingRepository.findById(trainingId)
                            .ifPresent(training -> {
                                trainingPopularity.put(training.getTitle(), count);
                            });
                });
        
        analytics.put("trainingPopularity", trainingPopularity);
        
        return analytics;
    }
    
    public List<TrainingParticipant> getTrainingParticipants(Long trainingId) {
        return participantRepository.findByTrainingId(trainingId);
    }
    
    public List<Training> getEmployeeTrainings(String employeeId) {
        List<TrainingParticipant> participants = participantRepository.findByEmployeeId(employeeId);
        return participants.stream()
                .map(p -> trainingRepository.findById(p.getTrainingId()).orElse(null))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }
}