package org.example.socialmediabe.service.impl;

import jakarta.persistence.criteria.Predicate;
import org.apache.coyote.BadRequestException;
import org.example.socialmediabe.dto.request.ReportRequest;
import org.example.socialmediabe.dto.response.ReportResponse;
import org.example.socialmediabe.entity.Post;
import org.example.socialmediabe.entity.Report;
import org.example.socialmediabe.entity.User;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.repository.PostRepository;
import org.example.socialmediabe.repository.ReportRepository;
import org.example.socialmediabe.repository.UserRepository;
import org.example.socialmediabe.service.ReportService;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ReportServiceImpl implements ReportService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final PostRepository postRepository;

    public ReportServiceImpl(ReportRepository reportRepository, UserRepository userRepository, PostRepository postRepository) {
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.postRepository = postRepository;
    }

    @Override
    public ReportResponse createReport(ReportRequest request) {
        User reporter = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("Reporter not found"));

        Report report = new Report();
        report.setReporter(reporter);
        report.setReason(request.getReason());

        if (request.getReportedUserId() != null) {
            User reportedUser = userRepository.findById(request.getReportedUserId())
                    .orElseThrow(() -> new RuntimeException("Reported user not found"));
            report.setReportedUser(reportedUser);
        }

        if (request.getReportedPostId() != null) {
            Post reportedPost = postRepository.findById(request.getReportedPostId())
                    .orElseThrow(() -> new RuntimeException("Reported post not found"));
            report.setReportedPost(reportedPost);
        }

        if (report.getReportedUser() == null && report.getReportedPost() == null) {
            throw new RuntimeException("You must report either a user or a post");
        }

        report.setStatus(Report.Status.PENDING);
        Report saved = reportRepository.save(report);
        return mapToResponse(saved);
    }

    @Override
    public List<ReportResponse> getReports(String statusStr) {
        Report.Status status = null;
        if (statusStr != null && !statusStr.isBlank()) {
            status = Report.Status.valueOf(statusStr.toUpperCase());
        }

        List<Report> reports;
        if (status != null) {
            reports = reportRepository.findByStatus(status);
        } else {
            reports = reportRepository.findAll();
        }

        return reports.stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public ReportResponse updateReportStatus(Long reportId, String statusStr) throws AppException, BadRequestException {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new AppException(400, "Report not found"));

        try {
            Report.Status status = Report.Status.valueOf(statusStr.toUpperCase());
            report.setStatus(status);
            reportRepository.save(report);
            return mapToResponse(report);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status: " + statusStr);
        }
    }



    private ReportResponse mapToResponse(Report r) {
        ReportResponse res = new ReportResponse();
        res.setId(r.getId());
        res.setReporterId(r.getReporter().getId());
        res.setReporterUsername(r.getReporter().getUsername());

        if (r.getReportedUser() != null) {
            res.setReportedUserId(r.getReportedUser().getId());
            res.setReportedUsername(r.getReportedUser().getUsername());
        }

        if (r.getReportedPost() != null) {
            res.setReportedPostId(r.getReportedPost().getId());
            res.setReportedPostTitle(r.getReportedPost().getContent()); // hoặc content
        }

        res.setReason(r.getReason());
        res.setStatus(r.getStatus().name());
        res.setCreatedAt(r.getCreatedAt());
        return res;
    }
}
