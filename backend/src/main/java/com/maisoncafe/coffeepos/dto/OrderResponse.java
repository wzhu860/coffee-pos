package com.maisoncafe.coffeepos.dto;

import java.util.List;

public class OrderResponse {
  public String id;
  public List<OrderLineResponse> items;
  public Long cashierId;
  public String cashierName;
  public Double total;
  public String paymentMethod;
  public PaymentSummary paymentDetails;
  public String status;
  public String orderNote;
  public String createdAt;

  public OrderResponse() {
  }

  public OrderResponse(
      String id,
      List<OrderLineResponse> items,
      Long cashierId,
      String cashierName,
      Double total,
      String paymentMethod,
      PaymentSummary paymentDetails,
      String status,
      String orderNote,
      String createdAt
  ) {
    this.id = id;
    this.items = items;
    this.cashierId = cashierId;
    this.cashierName = cashierName;
    this.total = total;
    this.paymentMethod = paymentMethod;
    this.paymentDetails = paymentDetails;
    this.status = status;
    this.orderNote = orderNote;
    this.createdAt = createdAt;
  }
}
