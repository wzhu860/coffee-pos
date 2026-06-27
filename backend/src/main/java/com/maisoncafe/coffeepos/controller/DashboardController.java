package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.DashboardStatsDto;
import com.maisoncafe.coffeepos.dto.RevenuePointDto;
import com.maisoncafe.coffeepos.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
  private final DashboardService dashboardService;

  public DashboardController(DashboardService dashboardService) {
    this.dashboardService = dashboardService;
  }

  @GetMapping("/stats")
  public ApiResponse<DashboardStatsDto> stats() {
    return ApiResponse.success(dashboardService.stats());
  }

  @GetMapping("/weekly-revenue")
  public ApiResponse<List<RevenuePointDto>> weeklyRevenue() {
    return ApiResponse.success(dashboardService.weeklyRevenue());
  }
}
