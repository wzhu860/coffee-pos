package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.DailyReportDto;
import com.maisoncafe.coffeepos.service.DailyReportPdfService;
import com.maisoncafe.coffeepos.service.ReportService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
  private final ReportService reportService;
  private final DailyReportPdfService dailyReportPdfService;

  public ReportController(ReportService reportService, DailyReportPdfService dailyReportPdfService) {
    this.reportService = reportService;
    this.dailyReportPdfService = dailyReportPdfService;
  }

  @GetMapping("/daily")
  public ApiResponse<DailyReportDto> daily(@RequestParam(required = false) String date) {
    return ApiResponse.success(reportService.daily(date));
  }

  @GetMapping(value = "/daily/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
  public ResponseEntity<byte[]> dailyPdf(@RequestParam(required = false) String date) {
    byte[] pdfBytes = dailyReportPdfService.generate(date);
    String fileName = "daily-report" + (date == null || date.isBlank() ? "" : "-" + date) + ".pdf";
    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(fileName).build().toString())
        .contentType(MediaType.APPLICATION_PDF)
        .body(pdfBytes);
  }
}
