package com.maisoncafe.coffeepos.controller;

import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.dto.OrderListItem;
import com.maisoncafe.coffeepos.dto.OrderRequest;
import com.maisoncafe.coffeepos.dto.OrderResponse;
import com.maisoncafe.coffeepos.dto.OrderUpdateRequest;
import com.maisoncafe.coffeepos.service.AuthService;
import com.maisoncafe.coffeepos.service.OrderService;
import com.maisoncafe.coffeepos.entity.UserEntity;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
  private final OrderService orderService;
  private final AuthService authService;

  public OrderController(OrderService orderService, AuthService authService) {
    this.orderService = orderService;
    this.authService = authService;
  }

  @GetMapping
  public ApiResponse<List<OrderListItem>> list(
      @RequestParam(required = false) String date,
      @RequestParam(required = false) String status,
      @RequestParam(required = false) Long cashier,
      @RequestParam(required = false) String payment,
      @RequestParam(required = false) String search
  ) {
    return ApiResponse.success(orderService.list(date, status, cashier, payment, search));
  }

  @GetMapping("/{id}")
  public ApiResponse<OrderResponse> getById(@PathVariable String id) {
    return ApiResponse.success(orderService.getById(id));
  }

  @PostMapping
  public ApiResponse<OrderResponse> create(@Valid @RequestBody OrderRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager", "Cashier");
    UserEntity currentUser = authService.requireCurrentUserEntity(session);
    return ApiResponse.success(orderService.create(request, currentUser));
  }

  @PutMapping("/{id}")
  public ApiResponse<OrderResponse> update(@PathVariable String id, @Valid @RequestBody OrderUpdateRequest request, HttpSession session) {
    authService.requireAnyRole(session, "Admin", "Manager");
    return ApiResponse.success(orderService.update(id, request));
  }
}
