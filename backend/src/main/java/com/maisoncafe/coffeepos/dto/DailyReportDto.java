package com.maisoncafe.coffeepos.dto;

import java.util.List;

public class DailyReportDto {
  public String date;
  public Double totalRevenue;
  public Integer totalOrders;
  public Double avgOrderValue;
  public Integer itemsSold;
  public List<HourlyRevenueDto> hourlyRevenue;
  public List<CategoryDailyDto> byCategory;
  public List<StaffPerformanceDto> staffPerformance;

  public DailyReportDto() {
  }

  public DailyReportDto(
      String date,
      Double totalRevenue,
      Integer totalOrders,
      Double avgOrderValue,
      Integer itemsSold,
      List<HourlyRevenueDto> hourlyRevenue,
      List<CategoryDailyDto> byCategory,
      List<StaffPerformanceDto> staffPerformance
  ) {
    this.date = date;
    this.totalRevenue = totalRevenue;
    this.totalOrders = totalOrders;
    this.avgOrderValue = avgOrderValue;
    this.itemsSold = itemsSold;
    this.hourlyRevenue = hourlyRevenue;
    this.byCategory = byCategory;
    this.staffPerformance = staffPerformance;
  }
}
