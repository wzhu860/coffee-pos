package com.maisoncafe.coffeepos.dto;

public class CompanyProfileDto {
  public Long id;
  public String companyName;
  public String address;
  public String phone;
  public String abn;
  public String createdAt;
  public String updatedAt;

  public CompanyProfileDto() {
  }

  public CompanyProfileDto(
      Long id,
      String companyName,
      String address,
      String phone,
      String abn,
      String createdAt,
      String updatedAt
  ) {
    this.id = id;
    this.companyName = companyName;
    this.address = address;
    this.phone = phone;
    this.abn = abn;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
