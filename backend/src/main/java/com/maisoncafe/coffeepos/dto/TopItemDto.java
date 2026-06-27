package com.maisoncafe.coffeepos.dto;

public class TopItemDto {
  public String name;
  public Integer sold;
  public Double revenue;

  public TopItemDto() {
  }

  public TopItemDto(String name, Integer sold, Double revenue) {
    this.name = name;
    this.sold = sold;
    this.revenue = revenue;
  }
}
