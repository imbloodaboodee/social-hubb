package org.example.socialmediabe.service;

import org.apache.coyote.BadRequestException;
import org.example.socialmediabe.dto.request.ReportRequest;
import org.example.socialmediabe.dto.response.ReportResponse;
import org.example.socialmediabe.exception.AppException;

import java.util.List;

public interface ReportService {
    ReportResponse createReport(ReportRequest request);
    List<ReportResponse> getReports(String status);
    ReportResponse updateReportStatus(Long reportId, String status) throws AppException, BadRequestException;
}
