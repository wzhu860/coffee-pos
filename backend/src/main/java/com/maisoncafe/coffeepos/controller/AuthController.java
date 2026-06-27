package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.LoginRequest;
import com.maisoncafe.coffeepos.dto.UserDto;
import com.maisoncafe.coffeepos.service.AuthService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @PostMapping("/login")
  public ApiResponse<UserDto> login(@Valid @RequestBody LoginRequest request, HttpSession session) {
    return ApiResponse.success("Login successful", authService.login(request, session));
  }

  @PostMapping("/logout")
  public ApiResponse<String> logout(HttpSession session) {
    authService.logout(session);
    return ApiResponse.success("Logged out successfully", "ok");
  }

  @GetMapping("/me")
  public ApiResponse<UserDto> me(HttpSession session) {
    return ApiResponse.success(authService.currentUserOrNull(session));
  }
}
