package com.maisoncafe.coffeepos.dto;

import java.util.List;

public class OrderLineResponse {
  public Long menuItemId;
  public String name;
  public Integer quantity;
  public Double basePrice;
  public List<AddOnDto> selectedAddOns;
  public Double subtotal;

  public OrderLineResponse() {
  }

  public OrderLineResponse(
      Long menuItemId,
      String name,
      Integer quantity,
      Double basePrice,
      List<AddOnDto> selectedAddOns,
      Double subtotal
  ) {
    this.menuItemId = menuItemId;
    this.name = name;
    this.quantity = quantity;
    this.basePrice = basePrice;
    this.selectedAddOns = selectedAddOns;
    this.subtotal = subtotal;
  }
}
