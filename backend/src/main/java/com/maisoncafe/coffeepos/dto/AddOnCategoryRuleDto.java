package com.maisoncafe.coffeepos.dto;

import java.util.List;

public class AddOnCategoryRuleDto {
  public Long id;
  public String category;
  public List<String> allowedGroups;
  public String createdAt;
  public String updatedAt;

  public AddOnCategoryRuleDto() {
  }

  public AddOnCategoryRuleDto(Long id, String category, List<String> allowedGroups, String createdAt, String updatedAt) {
    this.id = id;
    this.category = category;
    this.allowedGroups = allowedGroups;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
