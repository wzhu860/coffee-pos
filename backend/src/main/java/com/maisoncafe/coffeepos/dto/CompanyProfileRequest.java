package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.NotBlank;

public class CompanyProfileRequest {
  @NotBlank
  public String companyName;
  @NotBlank
  public String address;
  @NotBlank
  public String phone;
  @NotBlank
  public String abn;

  public CompanyProfileRequest() {
  }

  public CompanyProfileRequest(String companyName, String address, String phone, String abn) {
    this.companyName = companyName;
    this.address = address;
    this.phone = phone;
    this.abn = abn;
  }
}
