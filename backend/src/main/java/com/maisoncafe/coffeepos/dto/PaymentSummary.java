package com.maisoncafe.coffeepos.dto;

public class PaymentSummary {
  public String abn;
  public Double gstRate;
  public Double gstAmount;

  public PaymentSummary() {
  }

  public PaymentSummary(String abn, Double gstRate, Double gstAmount) {
    this.abn = abn;
    this.gstRate = gstRate;
    this.gstAmount = gstAmount;
  }
}
