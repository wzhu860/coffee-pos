package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.NotNull;

import java.util.List;

public class OrderItemRequest {
  @NotNull
  public Long menuItemId;
  @NotNull
  public Integer quantity;
  public List<Long> selectedAddOns;

  public OrderItemRequest() {
  }

  public OrderItemRequest(Long menuItemId, Integer quantity, List<Long> selectedAddOns) {
    this.menuItemId = menuItemId;
    this.quantity = quantity;
    this.selectedAddOns = selectedAddOns;
  }
}
