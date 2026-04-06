package com.coalbilling.controller;

import com.coalbilling.model.Report;
import com.coalbilling.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    public ResponseEntity<Report> generateReport(
            @RequestParam String fromDate,
            @RequestParam String toDate) {
        return ResponseEntity.ok(reportService.generateReport(fromDate, toDate));
    }
}
