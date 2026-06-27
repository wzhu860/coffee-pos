package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.AddOnDto;
import com.maisoncafe.coffeepos.dto.CompanyProfileDto;
import com.maisoncafe.coffeepos.dto.OrderLineResponse;
import com.maisoncafe.coffeepos.dto.OrderResponse;
import com.maisoncafe.coffeepos.dto.PrinterInfoDto;
import com.maisoncafe.coffeepos.exception.ConflictException;
import org.springframework.stereotype.Service;

import javax.print.Doc;
import javax.print.DocFlavor;
import javax.print.DocPrintJob;
import javax.print.PrintService;
import javax.print.PrintServiceLookup;
import javax.print.SimpleDoc;
import javax.print.attribute.HashPrintRequestAttributeSet;
import javax.print.attribute.PrintRequestAttributeSet;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.Charset;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ReceiptPrinterService {
  private static final Charset RECEIPT_CHARSET = Charset.forName("windows-1252");
  private static final byte[] INIT = new byte[] { 0x1B, 0x40 };
  private static final byte[] CUT = new byte[] { 0x1D, 0x56, 0x00 };
  private static final byte[] OPEN_DRAWER = new byte[] { 0x1B, 0x70, 0x00, 0x40, 0x50 };

  public List<PrinterInfoDto> listPrinters() {
    PrintService[] services = PrintServiceLookup.lookupPrintServices(null, null);
    PrintService defaultService = PrintServiceLookup.lookupDefaultPrintService();
    List<PrinterInfoDto> printers = new ArrayList<PrinterInfoDto>();
    for (PrintService service : services) {
      printers.add(new PrinterInfoDto(
          service.getName(),
          defaultService != null && defaultService.getName().equals(service.getName())
      ));
    }
    return printers;
  }

  public void openCashDrawer(String printerName) {
    sendRaw(printerName, OPEN_DRAWER);
  }

  public void printTestReceipt(String printerName, CompanyProfileDto companyProfile) {
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    write(output, INIT);
    writeLine(output, center(safe(companyProfile.companyName, "Maison Cafe"), 42));
    writeLine(output, center("Printer test", 42));
    writeLine(output, line());
    writeLine(output, "SP-POS891UEd ESC/POS test");
    writeLine(output, "If this printed, receipts are ready.");
    writeLine(output, "Cash drawer pulse will follow.");
    writeLine(output, line());
    writeLine(output, LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
    feed(output, 4);
    write(output, OPEN_DRAWER);
    write(output, CUT);
    sendRaw(printerName, output.toByteArray());
  }

  public void printReceipt(String printerName, OrderResponse order, CompanyProfileDto companyProfile) {
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    double gstRate = order.paymentDetails == null || order.paymentDetails.gstRate == null ? 0d : order.paymentDetails.gstRate;
    double gstAmount = order.paymentDetails == null || order.paymentDetails.gstAmount == null ? 0d : order.paymentDetails.gstAmount;
    String abn = order.paymentDetails == null || order.paymentDetails.abn == null || order.paymentDetails.abn.isBlank()
        ? safe(companyProfile.abn, "")
        : order.paymentDetails.abn;

    write(output, INIT);
    writeLine(output, center(safe(companyProfile.companyName, "Maison Cafe"), 42));
    writeLine(output, center(safe(companyProfile.address, ""), 42));
    writeLine(output, center(safe(companyProfile.phone, ""), 42));
    if (!abn.isBlank()) {
      writeLine(output, center("ABN: " + abn, 42));
    }
    writeLine(output, line());
    writeLine(output, "Receipt: " + order.id);
    writeLine(output, "Cashier: " + safe(order.cashierName, ""));
    writeLine(output, "Payment: " + safe(order.paymentMethod, ""));
    writeLine(output, "Status: " + safe(order.status, ""));
    writeLine(output, "Created: " + safe(order.createdAt, ""));
    writeLine(output, line());

    for (OrderLineResponse item : order.items) {
      writeLine(output, trimToWidth(item.name + " x" + item.quantity, 42));
      writeLine(output, right("Base " + money(item.basePrice), money(item.subtotal), 42));
      if (item.selectedAddOns != null && !item.selectedAddOns.isEmpty()) {
        for (AddOnDto addOn : item.selectedAddOns) {
          writeLine(output, trimToWidth(" + " + addOn.name + " " + money(addOn.price), 42));
        }
      }
    }

    writeLine(output, line());
    writeLine(output, right("GST " + Math.round(gstRate * 100) + "%", money(gstAmount), 42));
    writeLine(output, right("TOTAL", money(order.total), 42));
    if (order.orderNote != null && !order.orderNote.isBlank()) {
      writeLine(output, line());
      writeLine(output, trimToWidth("Note: " + order.orderNote, 42));
    }
    writeLine(output, line());
    writeLine(output, center("Thanks for visiting", 42));
    feed(output, 4);
    if ("Cash".equalsIgnoreCase(order.paymentMethod)) {
      write(output, OPEN_DRAWER);
    }
    write(output, CUT);
    sendRaw(printerName, output.toByteArray());
  }

  private void sendRaw(String requestedPrinterName, byte[] bytes) {
    PrintService printer = resolvePrinter(requestedPrinterName);
    try {
      DocPrintJob job = printer.createPrintJob();
      Doc doc = new SimpleDoc(bytes, DocFlavor.BYTE_ARRAY.AUTOSENSE, null);
      PrintRequestAttributeSet attributes = new HashPrintRequestAttributeSet();
      job.print(doc, attributes);
    } catch (Exception exception) {
      throw new ConflictException("Printer job failed: " + exception.getMessage());
    }
  }

  private PrintService resolvePrinter(String requestedPrinterName) {
    PrintService[] services = PrintServiceLookup.lookupPrintServices(null, null);
    if (services.length == 0) {
      throw new ConflictException("No Windows printers are installed.");
    }

    String configuredName = firstNonBlank(requestedPrinterName, System.getenv("POS_PRINTER_NAME"));
    if (configuredName != null) {
      for (PrintService service : services) {
        if (service.getName().equalsIgnoreCase(configuredName) || service.getName().toLowerCase(Locale.ROOT).contains(configuredName.toLowerCase(Locale.ROOT))) {
          return service;
        }
      }
      throw new ConflictException("Printer not found: " + configuredName);
    }

    for (PrintService service : services) {
      String name = service.getName().toLowerCase(Locale.ROOT);
      if (name.contains("sp-pos") || name.contains("pos") || name.contains("receipt") || name.contains("thermal") || name.contains("80mm")) {
        return service;
      }
    }

    throw new ConflictException("No POS receipt printer found. Install SP-POS891UEd or set POS_PRINTER_NAME.");
  }

  private String firstNonBlank(String first, String second) {
    if (first != null && !first.isBlank()) {
      return first.trim();
    }
    if (second != null && !second.isBlank()) {
      return second.trim();
    }
    return null;
  }

  private void write(ByteArrayOutputStream output, byte[] bytes) {
    output.write(bytes, 0, bytes.length);
  }

  private void writeLine(ByteArrayOutputStream output, String value) {
    byte[] bytes = asciiSafe(value).getBytes(RECEIPT_CHARSET);
    output.write(bytes, 0, bytes.length);
    output.write('\n');
  }

  private void feed(ByteArrayOutputStream output, int lines) {
    for (int index = 0; index < lines; index++) {
      output.write('\n');
    }
  }

  private String safe(String value, String fallback) {
    return value == null || value.isBlank() ? fallback : value;
  }

  private String asciiSafe(String value) {
    String normalized = Normalizer.normalize(value == null ? "" : value, Normalizer.Form.NFD)
        .replaceAll("\\p{M}", "");
    return normalized.replaceAll("[^\\x20-\\x7E]", "");
  }

  private String line() {
    return "------------------------------------------";
  }

  private String center(String value, int width) {
    String text = trimToWidth(value, width);
    int padding = Math.max(0, (width - text.length()) / 2);
    return " ".repeat(padding) + text;
  }

  private String right(String left, String right, int width) {
    String safeLeft = asciiSafe(left);
    String safeRight = asciiSafe(right);
    int spaces = Math.max(1, width - safeLeft.length() - safeRight.length());
    return trimToWidth(safeLeft + " ".repeat(spaces) + safeRight, width);
  }

  private String trimToWidth(String value, int width) {
    String text = asciiSafe(value);
    return text.length() <= width ? text : text.substring(0, width);
  }

  private String money(Double value) {
    double amount = value == null ? 0d : value;
    return "$" + BigDecimal.valueOf(amount).setScale(2, RoundingMode.HALF_UP).toPlainString();
  }
}
