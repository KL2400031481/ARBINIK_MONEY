package com.arbinik.money.incident.service;

import com.arbinik.money.auth.entity.User;
import com.arbinik.money.auth.repository.UserRepository;
import com.arbinik.money.common.exception.ResourceNotFoundException;
import com.arbinik.money.incident.entity.SystemIncident;
import com.arbinik.money.incident.repository.SystemIncidentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class SystemIncidentService {

    private static final Logger log = LoggerFactory.getLogger(SystemIncidentService.class);
    private final SystemIncidentRepository incidentRepository;
    private final UserRepository userRepository;
    private final SecureRandom random = new SecureRandom();

    public SystemIncidentService(SystemIncidentRepository incidentRepository, UserRepository userRepository) {
        this.incidentRepository = incidentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SystemIncident createIncident(String category, String severity, String title, String description, String txRef, UUID eventId) {
        String incidentRef = "INC-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-" + (100000 + random.nextInt(900000));
        SystemIncident incident = new SystemIncident(incidentRef, category, severity, title, description);
        incident.setTransactionReference(txRef);
        incident.setEventId(eventId);

        SystemIncident saved = incidentRepository.save(incident);
        log.warn("System incident recorded: ref={}, severity={}, category={}, title={}",
                incidentRef, severity, category, title);
        return saved;
    }

    @Transactional(readOnly = true)
    public Page<SystemIncident> listIncidents(String status, String severity, Pageable pageable) {
        if (status != null && !status.isBlank()) {
            return incidentRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase(), pageable);
        }
        if (severity != null && !severity.isBlank()) {
            return incidentRepository.findBySeverityOrderByCreatedAtDesc(severity.toUpperCase(), pageable);
        }
        return incidentRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    @Transactional(readOnly = true)
    public List<SystemIncident> getRecentIncidents() {
        return incidentRepository.findTop10ByOrderByCreatedAtDesc();
    }

    @Transactional
    public SystemIncident resolveIncident(UUID incidentId, String notes, UUID adminUserId) {
        SystemIncident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident not found: " + incidentId));

        User admin = userRepository.findById(adminUserId)
                .orElse(null);

        incident.setStatus("RESOLVED");
        incident.setResolvedAt(Instant.now());
        incident.setResolvedBy(admin);
        incident.setResolutionNotes(notes);

        SystemIncident resolved = incidentRepository.save(incident);
        log.info("System incident resolved: ref={}, admin={}", incident.getIncidentReference(), adminUserId);
        return resolved;
    }

    @Transactional(readOnly = true)
    public long countOpenIncidents() {
        return incidentRepository.countByStatus("OPEN");
    }
}
