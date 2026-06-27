package com.maisoncafe.coffeepos.dto;

import java.util.List;

public class DashboardStatsDto {
  public Double todayRevenue;
  public Integer todayOrderCount;
  public Double avgOrderValue;
  public Integer menuItemCount;
  public Integer itemsSold;
  public List<RevenuePointDto> weeklyRevenue;
  public List<CategoryRevenueDto> salesByCategory;
  public List<TopItemDto> topItemsToday;

  public DashboardStatsDto() {
  }

  public DashboardStatsDto(
      Double todayRevenue,
      Integer todayOrderCount,
      Double avgOrderValue,
      Integer menuItemCount,
      Integer itemsSold,
      List<RevenuePointDto> weeklyRevenue,
      List<CategoryRevenueDto> salesByCategory,
      List<TopItemDto> topItemsToday
  ) {
    this.todayRevenue = todayRevenue;
    this.todayOrderCount = todayOrderCount;
    this.avgOrderValue = avgOrderValue;
    this.menuItemCount = menuItemCount;
    this.itemsSold = itemsSold;
    this.weeklyRevenue = weeklyRevenue;
    this.salesByCategory = salesByCategory;
    this.topItemsToday = topItemsToday;
  }
}
