package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApiRootController {
  @GetMapping
  public ApiResponse<Map<String, String>> index() {
    Map<String, String> endpoints = new LinkedHashMap<String, String>();
    endpoints.put("dashboard", "/api/dashboard/stats");
    endpoints.put("menu", "/api/menu");
    endpoints.put("addOns", "/api/add-ons");
    endpoints.put("addOnRules", "/api/add-on-rules");
    endpoints.put("orders", "/api/orders");
    endpoints.put("reports", "/api/reports/daily");
    endpoints.put("users", "/api/users");
    endpoints.put("companyProfile", "/api/company-profile");
    return ApiResponse.success(endpoints);
  }
}
