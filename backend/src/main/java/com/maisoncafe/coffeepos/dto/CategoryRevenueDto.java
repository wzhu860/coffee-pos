package com.maisoncafe.coffeepos.dto;

public class CategoryRevenueDto {
  public String category;
  public Double revenue;
  public Integer percentage;

  public CategoryRevenueDto() {
  }

  public CategoryRevenueDto(String category, Double revenue, Integer percentage) {
    this.category = category;
    this.revenue = revenue;
    this.percentage = percentage;
  }
}
