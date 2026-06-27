package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.PrinterActionRequest;
import com.maisoncafe.coffeepos.dto.PrinterInfoDto;
import com.maisoncafe.coffeepos.service.AuthService;
import com.maisoncafe.coffeepos.service.CompanyProfileService;
import com.maisoncafe.coffeepos.service.OrderService;
import com.maisoncafe.coffeepos.service.ReceiptPrinterService;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/print")
public class PrintController {
  private final ReceiptPrinterService receiptPrinterService;
  private final OrderService orderService;
  private final CompanyProfileService companyProfileService;
  private final AuthService authService;

  public PrintController(
      ReceiptPrinterService receiptPrinterService,
      OrderService orderService,
      CompanyProfileService companyProfileService,
      AuthService authService
  ) {
    this.receiptPrinterService = receiptPrinterService;
    this.orderService = orderService;
    this.companyProfileService = companyProfileService;
    this.authService = authService;
  }

  @GetMapping("/printers")
  public ApiResponse<List<PrinterInfoDto>> printers(HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager", "Cashier");
    return ApiResponse.success(receiptPrinterService.listPrinters());
  }

  @PostMapping("/test-receipt")
  public ApiResponse<String> testReceipt(@RequestBody(required = false) PrinterActionRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    receiptPrinterService.printTestReceipt(printerName(request), companyProfileService.getCurrent());
    return ApiResponse.success("Test receipt sent", null);
  }

  @PostMapping("/cash-drawer")
  public ApiResponse<String> openCashDrawer(@RequestBody(required = false) PrinterActionRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager", "Cashier");
    receiptPrinterService.openCashDrawer(printerName(request));
    return ApiResponse.success("Cash drawer pulse sent", null);
  }

  @PostMapping("/orders/{id}/receipt")
  public ApiResponse<String> printOrderReceipt(
      @PathVariable String id,
      @RequestBody(required = false) PrinterActionRequest request,
      HttpSession session
  ) {
    authService.requireAnyRole(session, "Admin", "Manager", "Cashier");
    receiptPrinterService.printReceipt(printerName(request), orderService.getById(id), companyProfileService.getCurrent());
    return ApiResponse.success("Receipt sent", null);
  }

  private String printerName(PrinterActionRequest request) {
    return request == null ? null : request.printerName;
  }
}
