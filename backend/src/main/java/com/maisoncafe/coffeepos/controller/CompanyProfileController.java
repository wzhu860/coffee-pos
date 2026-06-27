package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.CompanyProfileDto;
import com.maisoncafe.coffeepos.dto.CompanyProfileRequest;
import com.maisoncafe.coffeepos.service.AuthService;
import com.maisoncafe.coffeepos.service.CompanyProfileService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/company-profile")
public class CompanyProfileController {
  private final CompanyProfileService companyProfileService;
  private final AuthService authService;

  public CompanyProfileController(CompanyProfileService companyProfileService, AuthService authService) {
    this.companyProfileService = companyProfileService;
    this.authService = authService;
  }

  @GetMapping
  public ApiResponse<CompanyProfileDto> current() {
    return ApiResponse.success(companyProfileService.getCurrent());
  }

  @PutMapping
  public ApiResponse<CompanyProfileDto> update(@Valid @RequestBody CompanyProfileRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    return ApiResponse.success("Company profile updated successfully", companyProfileService.update(request));
  }
}
