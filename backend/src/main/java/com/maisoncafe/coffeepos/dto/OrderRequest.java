package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class OrderRequest {
  @NotNull
  public List<OrderItemRequest> items;
  @NotNull
  public Long cashierId;
  @NotBlank
  public String paymentMethod;
  public String status;
  public PaymentDetailsRequest paymentDetails;
  public String orderNote;

  public OrderRequest() {
  }

  public OrderRequest(
      List<OrderItemRequest> items,
      Long cashierId,
      String paymentMethod,
      String status,
      PaymentDetailsRequest paymentDetails,
      String orderNote
  ) {
    this.items = items;
    this.cashierId = cashierId;
    this.paymentMethod = paymentMethod;
    this.status = status;
    this.paymentDetails = paymentDetails;
    this.orderNote = orderNote;
  }
}
