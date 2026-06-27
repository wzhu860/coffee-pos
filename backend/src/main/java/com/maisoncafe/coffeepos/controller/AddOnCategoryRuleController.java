package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.AddOnCategoryRuleDto;
import com.maisoncafe.coffeepos.dto.AddOnCategoryRuleRequest;
import com.maisoncafe.coffeepos.service.AddOnCategoryRuleService;
import com.maisoncafe.coffeepos.service.AuthService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/add-on-rules")
public class AddOnCategoryRuleController {
  private final AddOnCategoryRuleService ruleService;
  private final AuthService authService;

  public AddOnCategoryRuleController(AddOnCategoryRuleService ruleService, AuthService authService) {
    this.ruleService = ruleService;
    this.authService = authService;
  }

  @GetMapping
  public ApiResponse<List<AddOnCategoryRuleDto>> list() {
    return ApiResponse.success(ruleService.list());
  }

  @PutMapping
  public ApiResponse<List<AddOnCategoryRuleDto>> replaceAll(
      @Valid @RequestBody List<AddOnCategoryRuleRequest> requests,
      HttpSession session
  ) {
    authService.requireAnyRole(session, "Admin", "Manager");
    return ApiResponse.success("Category rules updated successfully", ruleService.replaceAll(requests));
  }
}
