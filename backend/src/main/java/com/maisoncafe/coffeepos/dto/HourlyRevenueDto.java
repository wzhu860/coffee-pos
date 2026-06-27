package com.maisoncafe.coffeepos.dto;

public class HourlyRevenueDto {
  public String hour;
  public Double revenue;

  public HourlyRevenueDto() {
  }

  public HourlyRevenueDto(String hour, Double revenue) {
    this.hour = hour;
    this.revenue = revenue;
  }
}
