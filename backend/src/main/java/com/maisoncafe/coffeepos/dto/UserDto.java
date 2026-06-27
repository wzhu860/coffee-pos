package com.maisoncafe.coffeepos.dto;

public class UserDto {
  public Long id;
  public String fullName;
  public String username;
  public String role;
  public Boolean active;
  public String createdAt;
  public String initials;
  public Boolean owner;

  public UserDto() {
  }

  public UserDto(Long id, String fullName, String username, String role, Boolean active, String createdAt, String initials, Boolean owner) {
    this.id = id;
    this.fullName = fullName;
    this.username = username;
    this.role = role;
    this.active = active;
    this.createdAt = createdAt;
    this.initials = initials;
    this.owner = owner;
  }
}
