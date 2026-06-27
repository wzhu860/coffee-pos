package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.UserDto;
import com.maisoncafe.coffeepos.dto.UserRequest;
import com.maisoncafe.coffeepos.service.AuthService;
import com.maisoncafe.coffeepos.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
  private final UserService userService;
  private final AuthService authService;

  public UserController(UserService userService, AuthService authService) {
    this.userService = userService;
    this.authService = authService;
  }

  @GetMapping
  public ApiResponse<List<UserDto>> list(HttpSession session) {
    authService.requireAnyRole(session, "Admin");
    return ApiResponse.success(userService.list());
  }

  @PostMapping
  public ApiResponse<UserDto> create(@Valid @RequestBody UserRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin");
    return ApiResponse.success(userService.create(request));
  }

  @PutMapping("/{id}")
  public ApiResponse<UserDto> update(@PathVariable Long id, @Valid @RequestBody UserRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin");
    return ApiResponse.success(userService.update(id, request));
  }

  @DeleteMapping("/{id}")
  public ApiResponse<String> delete(@PathVariable Long id, HttpSession session) {
    authService.requireAnyRole(session, "Admin");
    return ApiResponse.success(userService.delete(id));
  }
}
