package com.maisoncafe.coffeepos.dto;

public class CategoryDailyDto {
  public String category;
  public Double revenue;
  public Integer pcs;

  public CategoryDailyDto() {
  }

  public CategoryDailyDto(String category, Double revenue, Integer pcs) {
    this.category = category;
    this.revenue = revenue;
    this.pcs = pcs;
  }
}
