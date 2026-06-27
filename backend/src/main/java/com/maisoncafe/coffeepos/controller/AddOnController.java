package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.AddOnDto;
import com.maisoncafe.coffeepos.dto.AddOnRequest;
import com.maisoncafe.coffeepos.service.AuthService;
import com.maisoncafe.coffeepos.service.AddOnService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/add-ons")
public class AddOnController {
  private final AddOnService addOnService;
  private final AuthService authService;

  public AddOnController(AddOnService addOnService, AuthService authService) {
    this.addOnService = addOnService;
    this.authService = authService;
  }

  @GetMapping
  public ApiResponse<List<AddOnDto>> list() {
    return ApiResponse.success(addOnService.list());
  }

  @PostMapping
  public ApiResponse<AddOnDto> create(@Valid @RequestBody AddOnRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    return ApiResponse.success("Add-on created successfully", addOnService.create(request));
  }

  @PutMapping("/{id}")
  public ApiResponse<AddOnDto> update(@PathVariable Long id, @Valid @RequestBody AddOnRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    return ApiResponse.success("Add-on updated successfully", addOnService.update(id, request));
  }

  @DeleteMapping("/{id}")
  public ApiResponse<String> delete(@PathVariable Long id, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    addOnService.delete(id);
    return ApiResponse.success("Add-on deleted successfully", null);
  }
}
