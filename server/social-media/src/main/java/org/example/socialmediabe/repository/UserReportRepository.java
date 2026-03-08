package org.example.socialmediabe.repository;

import org.example.socialmediabe.entity.UserReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserReportRepository extends JpaRepository<UserReport, Long> {
    List<UserReport> findByStatus(UserReport.Status status);
}
