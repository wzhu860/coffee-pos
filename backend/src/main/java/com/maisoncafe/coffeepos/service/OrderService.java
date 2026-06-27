package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.AddOnDto;
import com.maisoncafe.coffeepos.dto.OrderItemRequest;
import com.maisoncafe.coffeepos.dto.OrderListItem;
import com.maisoncafe.coffeepos.dto.OrderRequest;
import com.maisoncafe.coffeepos.dto.OrderResponse;
import com.maisoncafe.coffeepos.dto.OrderUpdateRequest;
import com.maisoncafe.coffeepos.entity.AddOnEntity;
import com.maisoncafe.coffeepos.entity.MenuItemEntity;
import com.maisoncafe.coffeepos.entity.OrderEntity;
import com.maisoncafe.coffeepos.entity.OrderItemEntity;
import com.maisoncafe.coffeepos.entity.UserEntity;
import com.maisoncafe.coffeepos.mapper.CoffeePosMapper;
import com.maisoncafe.coffeepos.repository.AddOnRepository;
import com.maisoncafe.coffeepos.repository.MenuItemRepository;
import com.maisoncafe.coffeepos.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicReference;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional
public class OrderService {
  private final OrderRepository orderRepository;
  private final MenuItemRepository menuItemRepository;
  private final AddOnRepository addOnRepository;

  public OrderService(OrderRepository orderRepository, MenuItemRepository menuItemRepository, AddOnRepository addOnRepository) {
    this.orderRepository = orderRepository;
    this.menuItemRepository = menuItemRepository;
    this.addOnRepository = addOnRepository;
  }

  @Transactional(readOnly = true)
  public List<OrderListItem> list(String date, String status, Long cashier, String payment, String search) {
    List<OrderEntity> entities = orderRepository.findAll();
    List<OrderListItem> result = new ArrayList<OrderListItem>();
    LocalDate targetDate = parseDate(date);

    for (OrderEntity entity : entities) {
      boolean matchesDate = targetDate == null || (entity.createdAt != null && entity.createdAt.toLocalDate().equals(targetDate));
      boolean matchesStatus = status == null || status.trim().isEmpty() || "All".equalsIgnoreCase(status) || entity.status.equalsIgnoreCase(status);
      boolean matchesCashier = cashier == null || cashier.equals(entity.cashierId);
      boolean matchesPayment = payment == null || payment.trim().isEmpty() || "All".equalsIgnoreCase(payment) || entity.paymentMethod.equalsIgnoreCase(payment);
      boolean matchesSearch = search == null || search.trim().isEmpty()
          || entity.id.toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT))
          || entity.cashierName.toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT));
      if (matchesDate && matchesStatus && matchesCashier && matchesPayment && matchesSearch) {
        result.add(CoffeePosMapper.toOrderListItem(entity));
      }
    }
    return result;
  }

  @Transactional(readOnly = true)
  public OrderResponse getById(String id) {
    OrderEntity entity = orderRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    return CoffeePosMapper.toOrderResponse(entity);
  }

  public OrderResponse create(OrderRequest request, UserEntity currentUser) {
    String id = "ORD-" + (orderRepository.count() + 100);
    OrderEntity order = new OrderEntity(id);
    order.cashierId = currentUser == null ? request.cashierId : currentUser.id;
    order.cashierName = currentUser == null ? cashierName(request.cashierId) : currentUser.fullName;
    order.paymentMethod = request.paymentMethod;
    order.status = request.status == null || request.status.trim().isEmpty() ? "Pending" : request.status;
    order.orderNote = request.orderNote;

    double gstRate = 0.1d;
    String abn = "";
    if (request.paymentDetails != null) {
      if (request.paymentDetails.gstRate != null) {
        gstRate = request.paymentDetails.gstRate;
      }
      if (request.paymentDetails.abn != null) {
        abn = request.paymentDetails.abn;
      }
    }
    order.gstRate = gstRate;
    order.abn = abn;

    double total = 0d;
    List<OrderItemEntity> createdItems = new ArrayList<OrderItemEntity>();
    for (OrderItemRequest itemRequest : request.items) {
      MenuItemEntity menuItem = menuItemRepository.findById(itemRequest.menuItemId)
          .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
      LinkedHashSet<AddOnEntity> addOns = resolveAddOns(itemRequest.selectedAddOns);
      double addOnTotal = 0d;
      for (AddOnEntity addOn : addOns) {
        addOnTotal += addOn.price;
      }
      double subtotal = roundMoney((menuItem.basePrice + addOnTotal) * itemRequest.quantity);
      total += subtotal;

      OrderItemEntity orderItem = new OrderItemEntity(order, menuItem, itemRequest.quantity, menuItem.basePrice, subtotal);
      orderItem.selectedAddOns = addOns;
      createdItems.add(orderItem);
    }

    order.total = roundMoney(total);
    order.gstAmount = roundMoney(total * gstRate);
    order.items = createdItems;
    for (OrderItemEntity item : createdItems) {
      item.order = order;
    }
    return CoffeePosMapper.toOrderResponse(orderRepository.save(order));
  }

  private double roundMoney(double value) {
    return Math.round(value * 100.0d) / 100.0d;
  }

  public OrderResponse update(String id, OrderUpdateRequest request) {
    OrderEntity entity = orderRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
    entity.status = request.status;
    if (request.paymentMethod != null && !request.paymentMethod.trim().isEmpty()) {
      entity.paymentMethod = request.paymentMethod;
    }
    return CoffeePosMapper.toOrderResponse(orderRepository.save(entity));
  }

  @Transactional(readOnly = true)
  public List<OrderEntity> all() {
    return orderRepository.findAll();
  }

  private LinkedHashSet<AddOnEntity> resolveAddOns(List<Long> selectedAddOnIds) {
    if (selectedAddOnIds == null || selectedAddOnIds.isEmpty()) {
      return new LinkedHashSet<AddOnEntity>();
    }
    LinkedHashSet<AddOnEntity> resolved = new LinkedHashSet<AddOnEntity>();
    for (Long addOnId : selectedAddOnIds) {
      Optional<AddOnEntity> entity = addOnRepository.findById(addOnId);
      if (entity.isPresent()) {
        resolved.add(entity.get());
      }
    }
    return resolved;
  }

  private String cashierName(Long cashierId) {
    if (cashierId == null) {
      return "Lucas Andrade";
    }
    if (cashierId.intValue() == 1) {
      return "Mei Lin";
    }
    if (cashierId.intValue() == 2) {
      return "Sofia Reyes";
    }
    return "Lucas Andrade";
  }

  private LocalDate parseDate(String date) {
    if (date == null || date.trim().isEmpty()) {
      return null;
    }
    try {
      return LocalDate.parse(date);
    } catch (Exception ignored) {
      return LocalDate.parse(date, DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    }
  }
}
