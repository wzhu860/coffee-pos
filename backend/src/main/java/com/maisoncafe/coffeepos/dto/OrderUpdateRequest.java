package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.NotBlank;

public class OrderUpdateRequest {
  @NotBlank
  public String status;
  public String paymentMethod;

  public OrderUpdateRequest() {
  }

  public OrderUpdateRequest(String status, String paymentMethod) {
    this.status = status;
    this.paymentMethod = paymentMethod;
  }
}
