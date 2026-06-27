package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.Valid;

import java.util.List;

public class MenuItemRequest {
  @NotBlank
  public String name;
  @NotBlank
  public String category;
  @NotNull
  @DecimalMin(value = "0.00")
  @Digits(integer = 10, fraction = 2)
  public Double basePrice;
  public String description;
  @Valid
  public List<AddOnDto> addOns;
  public Boolean available;

  public MenuItemRequest() {
  }

  public MenuItemRequest(
      String name,
      String category,
      Double basePrice,
      String description,
      List<AddOnDto> addOns,
      Boolean available
  ) {
    this.name = name;
    this.category = category;
    this.basePrice = basePrice;
    this.description = description;
    this.addOns = addOns;
    this.available = available;
  }
}
