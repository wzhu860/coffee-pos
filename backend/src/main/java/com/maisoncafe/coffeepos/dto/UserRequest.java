package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.NotBlank;

public class UserRequest {
  @NotBlank
  public String fullName;
  @NotBlank
  public String username;
  public String password;
  @NotBlank
  public String role;
  public Boolean active;

  public UserRequest() {
  }

  public UserRequest(String fullName, String username, String password, String role, Boolean active) {
    this.fullName = fullName;
    this.username = username;
    this.password = password;
    this.role = role;
    this.active = active;
  }
}
