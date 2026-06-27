package com.maisoncafe.coffeepos.dto;

import java.util.List;

public class MenuItemDto {
  public Long id;
  public String name;
  public String category;
  public Double basePrice;
  public String description;
  public List<AddOnDto> addOns;
  public Boolean available;
  public String createdAt;
  public String updatedAt;

  public MenuItemDto() {
  }

  public MenuItemDto(
      Long id,
      String name,
      String category,
      Double basePrice,
      String description,
      List<AddOnDto> addOns,
      Boolean available,
      String createdAt,
      String updatedAt
  ) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.basePrice = basePrice;
    this.description = description;
    this.addOns = addOns;
    this.available = available;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
