package com.maisoncafe.coffeepos.dto;

public class StaffPerformanceDto {
  public Long staffId;
  public String staffName;
  public Integer orders;
  public Double revenue;

  public StaffPerformanceDto() {
  }

  public StaffPerformanceDto(Long staffId, String staffName, Integer orders, Double revenue) {
    this.staffId = staffId;
    this.staffName = staffName;
    this.orders = orders;
    this.revenue = revenue;
  }
}
