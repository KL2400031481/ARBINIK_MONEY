package com.arbinik.money.incident.repository;

import com.arbinik.money.incident.entity.SystemIncident;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SystemIncidentRepository extends JpaRepository<SystemIncident, UUID> {
    Optional<SystemIncident> findByIncidentReference(String incidentReference);
    Page<SystemIncident> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
    Page<SystemIncident> findBySeverityOrderByCreatedAtDesc(String severity, Pageable pageable);
    Page<SystemIncident> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(String status);
    List<SystemIncident> findTop10ByOrderByCreatedAtDesc();
}
