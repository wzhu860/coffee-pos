package com.maisoncafe.coffeepos.dto;

public class PaymentDetailsRequest {
  public String abn;
  public Double gstRate;

  public PaymentDetailsRequest() {
  }

  public PaymentDetailsRequest(String abn, Double gstRate) {
    this.abn = abn;
    this.gstRate = gstRate;
  }
}
