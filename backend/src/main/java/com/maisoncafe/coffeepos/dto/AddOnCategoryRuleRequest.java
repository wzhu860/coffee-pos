package com.maisoncafe.coffeepos.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class AddOnCategoryRuleRequest {
  @NotBlank
  public String category;

  @NotNull
  public List<String> allowedGroups;

  public AddOnCategoryRuleRequest() {
  }

  public AddOnCategoryRuleRequest(String category, List<String> allowedGroups) {
    this.category = category;
    this.allowedGroups = allowedGroups;
  }
}
