package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.CategoryDailyDto;
import com.maisoncafe.coffeepos.dto.DailyReportDto;
import com.maisoncafe.coffeepos.dto.HourlyRevenueDto;
import com.maisoncafe.coffeepos.dto.StaffPerformanceDto;
import com.maisoncafe.coffeepos.entity.CompanyProfileEntity;
import com.maisoncafe.coffeepos.repository.CompanyProfileRepository;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.Charset;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DailyReportPdfService {
  private static final Charset PDF_CHARSET = Charset.forName("ISO-8859-1");
  private static final float PAGE_WIDTH = 595f;
  private static final float PAGE_HEIGHT = 842f;
  private static final float LEFT_MARGIN = 40f;
  private static final float RIGHT_MARGIN = 40f;
  private static final float TOP_MARGIN = 44f;
  private static final float BOTTOM_MARGIN = 42f;
  private static final float TITLE_SIZE = 20f;
  private static final float HEADER_SIZE = 11f;
  private static final float BODY_SIZE = 10f;
  private static final float LINE_HEIGHT = 14f;

  private final ReportService reportService;
  private final CompanyProfileRepository companyProfileRepository;

  public DailyReportPdfService(ReportService reportService, CompanyProfileRepository companyProfileRepository) {
    this.reportService = reportService;
    this.companyProfileRepository = companyProfileRepository;
  }

  public byte[] generate(String dateInput) {
    DailyReportDto report = reportService.daily(dateInput);
    CompanyProfileEntity companyProfile = companyProfileRepository.findAll().stream().findFirst().orElse(null);
    String companyName = companyProfile == null || companyProfile.companyName == null || companyProfile.companyName.isBlank()
        ? "Maison Café"
        : companyProfile.companyName;
    String address = companyProfile == null ? "" : safe(companyProfile.address);
    String phone = companyProfile == null ? "" : safe(companyProfile.phone);
    String abn = companyProfile == null ? "" : safe(companyProfile.abn);
    String reportDate = formatDate(report.date);

    List<String> lines = new ArrayList<String>();
    lines.add(companyName);
    if (!address.isBlank()) {
      lines.add(address);
    }
    if (!phone.isBlank()) {
      lines.add("Phone: " + phone);
    }
    if (!abn.isBlank()) {
      lines.add("ABN: " + abn);
    }
    lines.add("Daily Report - " + reportDate);
    lines.add("");
    lines.add("Summary");
    lines.add("Total Revenue: " + money(report.totalRevenue));
    lines.add("Total Orders: " + report.totalOrders);
    lines.add("Avg Order Value: " + money(report.avgOrderValue));
    lines.add("Items Sold: " + report.itemsSold);
    lines.add("");
    lines.add("Hourly Revenue");
    for (HourlyRevenueDto entry : report.hourlyRevenue) {
      lines.add(entry.hour + "  " + money(entry.revenue));
    }
    lines.add("");
    lines.add("By Category");
    for (CategoryDailyDto entry : report.byCategory) {
      lines.add(entry.category + "  " + money(entry.revenue) + "  (" + entry.pcs + " pcs)");
    }
    lines.add("");
    lines.add("Staff Performance");
    for (StaffPerformanceDto staff : report.staffPerformance) {
      lines.add(staff.staffName + "  " + staff.orders + " orders  " + money(staff.revenue));
    }

    List<List<String>> pages = paginate(lines);
    try {
      return buildPdf(pages);
    } catch (IOException exception) {
      throw new IllegalStateException("Failed to generate PDF", exception);
    }
  }

  private List<List<String>> paginate(List<String> lines) {
    int linesPerPage = Math.max(1, (int) ((PAGE_HEIGHT - TOP_MARGIN - BOTTOM_MARGIN - TITLE_SIZE - 8f) / LINE_HEIGHT));
    List<List<String>> pages = new ArrayList<List<String>>();
    for (int index = 0; index < lines.size(); index += linesPerPage) {
      pages.add(lines.subList(index, Math.min(lines.size(), index + linesPerPage)));
    }
    if (pages.isEmpty()) {
      pages.add(new ArrayList<String>());
    }
    return pages;
  }

  private byte[] buildPdf(List<List<String>> pages) throws IOException {
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    List<Integer> offsets = new ArrayList<Integer>();
    output.write("%PDF-1.4\n".getBytes(PDF_CHARSET));

    Map<Integer, String> objects = new LinkedHashMap<Integer, String>();
    StringBuilder kids = new StringBuilder();

    objects.put(1, "<< /Type /Catalog /Pages 2 0 R >>");
    objects.put(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");

    for (int index = 0; index < pages.size(); index++) {
      int pageObjectId = 4 + (index * 2);
      int contentObjectId = pageObjectId + 1;
      kids.append(pageObjectId).append(" 0 R ");
      objects.put(pageObjectId, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + (int) PAGE_WIDTH + " " + (int) PAGE_HEIGHT + "] /Resources << /Font << /F1 3 0 R >> >> /Contents " + contentObjectId + " 0 R >>");
      objects.put(contentObjectId, buildContentStream(pages.get(index)));
    }
    objects.put(2, "<< /Type /Pages /Kids [" + kids + "] /Count " + pages.size() + " >>");

    for (Map.Entry<Integer, String> entry : objects.entrySet()) {
      offsets.add(output.size());
      String objectText = entry.getKey() + " 0 obj\n" + entry.getValue() + "\nendobj\n";
      output.write(objectText.getBytes(PDF_CHARSET));
    }

    int xrefStart = output.size();
    output.write(("xref\n0 " + (objects.size() + 1) + "\n").getBytes(PDF_CHARSET));
    output.write("0000000000 65535 f \n".getBytes(PDF_CHARSET));
    for (Integer offset : offsets) {
      output.write(String.format("%010d 00000 n \n", offset).getBytes(PDF_CHARSET));
    }
    output.write(("trailer\n<< /Size " + (objects.size() + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefStart + "\n%%EOF").getBytes(PDF_CHARSET));
    return output.toByteArray();
  }

  private String buildContentStream(List<String> lines) {
    StringBuilder builder = new StringBuilder();
    builder.append("BT\n");
    builder.append("/F1 ").append(TITLE_SIZE).append(" Tf\n");
    builder.append(LEFT_MARGIN).append(" ").append(PAGE_HEIGHT - TOP_MARGIN).append(" Td\n");
    builder.append("(").append(escapePdfText(lines.isEmpty() ? "Daily Report" : lines.get(0))).append(") Tj\n");
    builder.append("/F1 ").append(HEADER_SIZE).append(" Tf\n");
    builder.append("0 ").append(-(LINE_HEIGHT + 6f)).append(" Td\n");

    for (int index = 1; index < lines.size(); index++) {
      String line = lines.get(index);
      if (line.isEmpty()) {
        builder.append("0 ").append(-LINE_HEIGHT).append(" Td\n");
        continue;
      }
      builder.append("/F1 ").append(BODY_SIZE).append(" Tf\n");
      builder.append("(").append(escapePdfText(line)).append(") Tj\n");
      builder.append("0 ").append(-LINE_HEIGHT).append(" Td\n");
    }
    builder.append("ET");
    String content = builder.toString();
    byte[] bytes = content.getBytes(PDF_CHARSET);
    return "<< /Length " + bytes.length + " >>\nstream\n" + content + "\nendstream";
  }

  private String formatDate(String value) {
    if (value == null || value.isBlank()) {
      return LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    }
    try {
      return LocalDate.parse(value).format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    } catch (Exception ignored) {
      return value;
    }
  }

  private String money(Double value) {
    double numeric = value == null ? 0d : value;
    if (Math.abs(numeric % 1d) < 1e-9) {
      return String.format("$%.0f", numeric);
    }
    return String.format("$%.2f", numeric);
  }

  private String safe(String value) {
    return value == null ? "" : value.trim();
  }

  private String escapePdfText(String value) {
    return safe(value)
        .replace("\\", "\\\\")
        .replace("(", "\\(")
        .replace(")", "\\)");
  }
}
