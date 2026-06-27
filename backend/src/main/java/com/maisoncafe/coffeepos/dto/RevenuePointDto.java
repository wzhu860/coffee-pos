package com.maisoncafe.coffeepos.dto;

public class RevenuePointDto {
  public String date;
  public Double revenue;

  public RevenuePointDto() {
  }

  public RevenuePointDto(String date, Double revenue) {
    this.date = date;
    this.revenue = revenue;
  }
}
