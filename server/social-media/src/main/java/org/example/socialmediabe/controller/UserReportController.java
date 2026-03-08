package org.example.socialmediabe.controller;

import org.apache.coyote.BadRequestException;
import org.example.socialmediabe.dto.request.ReportRequest;
import org.example.socialmediabe.dto.response.ReportResponse;
import org.example.socialmediabe.exception.AppException;
import org.example.socialmediabe.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class UserReportController {

    private final ReportService reportService;

    public UserReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    // ✅ Tạo report mới
    @PostMapping
    public ResponseEntity<ReportResponse> createReport(@RequestBody ReportRequest request) {
        ReportResponse response = reportService.createReport(request);
        return ResponseEntity.ok(response);
    }

    // ✅ Lấy danh sách report (có thể lọc theo status)
    @GetMapping
    public ResponseEntity<?> getReports(@RequestParam(required = false) String status) {
        List<ReportResponse> reports = reportService.getReports(status);
        return ResponseEntity.ok(reports);
    }

    // ✅ Thay đổi trạng thái của một report
    @PutMapping("/{id}/status")
    public ResponseEntity<ReportResponse> updateReportStatus(
            @PathVariable Long id,
            @RequestParam String status
    ) throws AppException, BadRequestException {
        ReportResponse response = reportService.updateReportStatus(id, status);
        return ResponseEntity.ok(response);
    }
}
