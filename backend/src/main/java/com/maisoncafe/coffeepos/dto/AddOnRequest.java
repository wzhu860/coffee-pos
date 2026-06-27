package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AddOnRequest {
  @NotBlank
  public String name;

  @NotBlank
  public String groupName;

  @NotNull
  @DecimalMin(value = "0.00")
  @Digits(integer = 10, fraction = 2)
  public Double price;

  public AddOnRequest() {
  }

  public AddOnRequest(String name, String groupName, Double price) {
    this.name = name;
    this.groupName = groupName;
    this.price = price;
  }
}
