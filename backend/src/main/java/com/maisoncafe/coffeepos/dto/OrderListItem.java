package com.maisoncafe.coffeepos.dto;

public class OrderListItem {
  public String id;
  public String time;
  public String cashier;
  public Integer items;
  public Double total;
  public String payment;
  public String status;

  public OrderListItem() {
  }

  public OrderListItem(String id, String time, String cashier, Integer items, Double total, String payment, String status) {
    this.id = id;
    this.time = time;
    this.cashier = cashier;
    this.items = items;
    this.total = total;
    this.payment = payment;
    this.status = status;
  }
}
