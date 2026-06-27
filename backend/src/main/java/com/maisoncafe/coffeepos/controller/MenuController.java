package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.MenuItemDto;
import com.maisoncafe.coffeepos.dto.MenuItemRequest;
import com.maisoncafe.coffeepos.service.AuthService;
import com.maisoncafe.coffeepos.service.MenuService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
public class MenuController {
  private final MenuService menuService;
  private final AuthService authService;

  public MenuController(MenuService menuService, AuthService authService) {
    this.menuService = menuService;
    this.authService = authService;
  }

  @GetMapping
  public ApiResponse<List<MenuItemDto>> list(
      @RequestParam(required = false) String category,
      @RequestParam(required = false) String search
  ) {
    return ApiResponse.success(menuService.list(category, search));
  }

  @PostMapping
  public ApiResponse<MenuItemDto> create(@Valid @RequestBody MenuItemRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    return ApiResponse.success(menuService.create(request));
  }

  @PutMapping("/{id}")
  public ApiResponse<MenuItemDto> update(@PathVariable Long id, @Valid @RequestBody MenuItemRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    return ApiResponse.success(menuService.update(id, request));
  }

  @DeleteMapping("/{id}")
  public ApiResponse<String> delete(@PathVariable Long id, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    menuService.delete(id);
    return ApiResponse.success("Menu item archived successfully", null);
  }
}
