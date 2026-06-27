package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.AddOnDto;
import com.maisoncafe.coffeepos.dto.CategoryDailyDto;
import com.maisoncafe.coffeepos.dto.CategoryRevenueDto;
import com.maisoncafe.coffeepos.dto.DailyReportDto;
import com.maisoncafe.coffeepos.dto.DashboardStatsDto;
import com.maisoncafe.coffeepos.dto.MenuItemDto;
import com.maisoncafe.coffeepos.dto.MenuItemRequest;
import com.maisoncafe.coffeepos.dto.HourlyRevenueDto;
import com.maisoncafe.coffeepos.dto.OrderItemRequest;
import com.maisoncafe.coffeepos.dto.OrderLineResponse;
import com.maisoncafe.coffeepos.dto.OrderListItem;
import com.maisoncafe.coffeepos.dto.OrderRequest;
import com.maisoncafe.coffeepos.dto.OrderResponse;
import com.maisoncafe.coffeepos.dto.OrderUpdateRequest;
import com.maisoncafe.coffeepos.dto.PaymentDetailsRequest;
import com.maisoncafe.coffeepos.dto.PaymentSummary;
import com.maisoncafe.coffeepos.dto.RevenuePointDto;
import com.maisoncafe.coffeepos.dto.StaffPerformanceDto;
import com.maisoncafe.coffeepos.dto.TopItemDto;
import com.maisoncafe.coffeepos.dto.UserDto;
import com.maisoncafe.coffeepos.dto.UserRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class MockStore {
  private final AtomicLong menuId = new AtomicLong(13);
  private final AtomicLong userId = new AtomicLong(5);

  private final List<MenuItemDto> menuItems = new ArrayList<MenuItemDto>();
  private final List<UserDto> users = new ArrayList<UserDto>();
  private final List<OrderListItem> orders = new ArrayList<OrderListItem>();

  public MockStore() {
    seedMenu();
    seedUsers();
    seedOrders();
  }

  public List<MenuItemDto> menuItems() {
    return menuItems;
  }

  public List<UserDto> users() {
    return users;
  }

  public List<OrderListItem> orders() {
    return orders;
  }

  public DashboardStatsDto dashboardStats() {
    return new DashboardStatsDto(
        996d,
        10,
        100d,
        11,
        31,
        Arrays.asList(
            new RevenuePointDto("06-13", 1200d),
            new RevenuePointDto("06-14", 1350d),
            new RevenuePointDto("06-15", 1650d),
            new RevenuePointDto("06-16", 900d),
            new RevenuePointDto("06-17", 1020d),
            new RevenuePointDto("06-18", 1060d),
            new RevenuePointDto("06-19", 980d)
        ),
        Arrays.asList(
            new CategoryRevenueDto("Coffee", 340d, 34),
            new CategoryRevenueDto("Food", 240d, 24),
            new CategoryRevenueDto("Tea", 166d, 17),
            new CategoryRevenueDto("Juice", 144d, 14),
            new CategoryRevenueDto("Cake", 106d, 11)
        ),
        Arrays.asList(
            new TopItemDto("Cappuccino", 8, 240d),
            new TopItemDto("Espresso", 4, 72d),
            new TopItemDto("Earl Grey", 3, 66d),
            new TopItemDto("Fresh Orange Juice", 3, 90d),
            new TopItemDto("Opera Cake", 3, 144d)
        )
    );
  }

  public DailyReportDto dailyReport() {
    return new DailyReportDto(
        "2026-06-19",
        996d,
        10,
        100d,
        31,
        Collections.<HourlyRevenueDto>emptyList(),
        Arrays.asList(
            new CategoryDailyDto("Coffee", 340d, 13),
            new CategoryDailyDto("Food", 240d, 6),
            new CategoryDailyDto("Juice", 166d, 5),
            new CategoryDailyDto("Cake", 144d, 3),
            new CategoryDailyDto("Tea", 101d, 4)
        ),
        Arrays.asList(
            new StaffPerformanceDto(1L, "Mei Lin", 5, 566d),
            new StaffPerformanceDto(2L, "Sofia Reyes", 4, 407d),
            new StaffPerformanceDto(3L, "Lucas Andrade", 1, 23d)
        )
    );
  }

  public List<RevenuePointDto> weeklyRevenue() {
    return dashboardStats().weeklyRevenue;
  }

  public List<MenuItemDto> findMenu(String category, String search) {
    List<MenuItemDto> filtered = new ArrayList<MenuItemDto>();
    for (MenuItemDto item : menuItems) {
      boolean matchesCategory = category == null || category.trim().isEmpty() || "All".equalsIgnoreCase(category) || item.category.equalsIgnoreCase(category);
      boolean matchesSearch = search == null || search.trim().isEmpty() || item.name.toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT));
      if (matchesCategory && matchesSearch) {
        filtered.add(item);
      }
    }
    return filtered;
  }

  public MenuItemDto createMenu(MenuItemRequest request) {
    MenuItemDto item = new MenuItemDto(
        menuId.getAndIncrement(),
        request.name,
        request.category,
        request.basePrice,
        request.description,
        request.addOns == null ? Collections.<AddOnDto>emptyList() : request.addOns,
        request.available == null || request.available,
        now(),
        now()
    );
    menuItems.add(item);
    return item;
  }

  public MenuItemDto updateMenu(Long id, MenuItemRequest request) {
    MenuItemDto updated = new MenuItemDto(
        id,
        request.name,
        request.category,
        request.basePrice,
        request.description,
        request.addOns == null ? Collections.<AddOnDto>emptyList() : request.addOns,
        request.available == null || request.available,
        now(),
        now()
    );
    replaceMenu(updated);
    return updated;
  }

  public void deleteMenu(Long id) {
    menuItems.removeIf(item -> item.id.equals(id));
  }

  public OrderResponse createOrder(OrderRequest request) {
    List<OrderLineResponse> lines = new ArrayList<OrderLineResponse>();
    double total = 0d;

    for (OrderItemRequest orderItem : request.items) {
      MenuItemDto menuItem = null;
      for (MenuItemDto candidate : menuItems) {
        if (candidate.id.equals(orderItem.menuItemId)) {
          menuItem = candidate;
          break;
        }
      }
      if (menuItem == null) {
        throw new IllegalArgumentException("Menu item not found");
      }

      List<AddOnDto> selectedAddOns = selectAddOns(menuItem, orderItem.selectedAddOns);
      double addOnTotal = 0d;
      for (AddOnDto addOn : selectedAddOns) {
        addOnTotal += addOn.price;
      }
      double subtotal = (menuItem.basePrice + addOnTotal) * orderItem.quantity;
      total += subtotal;
      lines.add(new OrderLineResponse(
          menuItem.id,
          menuItem.name,
          orderItem.quantity,
          menuItem.basePrice,
          selectedAddOns,
          subtotal
      ));
    }

    double gstRate = 0.1d;
    if (request.paymentDetails != null && request.paymentDetails.gstRate != null) {
      gstRate = request.paymentDetails.gstRate.doubleValue();
    }
    double gstAmount = Math.round(total * gstRate * 100.0) / 100.0;

    String abn = "";
    if (request.paymentDetails != null && request.paymentDetails.abn != null) {
      abn = request.paymentDetails.abn;
    }

    return new OrderResponse(
        "ORD-" + (194 + orders.size()),
        lines,
        request.cashierId,
        cashierName(request.cashierId),
        total,
        request.paymentMethod,
        new PaymentSummary(abn, gstRate, gstAmount),
        "Pending",
        request.orderNote,
        now()
    );
  }

  public OrderResponse updateOrder(String id, OrderUpdateRequest request) {
    String paymentMethod = request.paymentMethod == null ? "Cash" : request.paymentMethod;
    return new OrderResponse(
        id,
        Collections.<OrderLineResponse>emptyList(),
        1L,
        "Mei Lin",
        106d,
        paymentMethod,
        new PaymentSummary("", 0.1d, 8.73d),
        request.status,
        "",
        now()
    );
  }

  public String deleteUser(Long id) {
    users.removeIf(user -> user.id.equals(id));
    return "User deleted successfully";
  }

  public UserDto createUser(UserRequest request) {
    UserDto user = new UserDto(
        userId.getAndIncrement(),
        request.fullName,
        request.username,
        request.role,
        request.active == null || request.active,
        now(),
        initials(request.fullName),
        "Admin".equalsIgnoreCase(request.role)
    );
    users.add(user);
    return user;
  }

  public UserDto updateUser(Long id, UserRequest request) {
    UserDto updated = new UserDto(
        id,
        request.fullName,
        request.username,
        request.role,
        request.active == null || request.active,
        now(),
        initials(request.fullName),
        "Admin".equalsIgnoreCase(request.role)
    );
    users.removeIf(user -> user.id.equals(id));
    users.add(updated);
    return updated;
  }

  private void seedMenu() {
    menuItems.addAll(Arrays.asList(
        item(1L, "Espresso", "Coffee", 18d, "Rich double shot espresso", Arrays.asList(
            addon(11L, "Extra Shot", 8d),
            addon(12L, "Oat Milk", 6d),
            addon(13L, "Vanilla Syrup", 5d)
        )),
        item(2L, "Flat White", "Coffee", 28d, "Velvety micro-foam latte", Arrays.asList(
            addon(11L, "Extra Shot", 8d),
            addon(12L, "Oat Milk", 6d),
            addon(14L, "Caramel Syrup", 5d),
            addon(21L, "Skim milk", 0d)
        )),
        item(3L, "Cold Brew", "Coffee", 32d, "12-hour cold steeped", Arrays.asList(
            addon(11L, "Extra Shot", 8d),
            addon(15L, "Sweet Cream", 7d)
        )),
        item(4L, "Cappuccino", "Coffee", 30d, "Classic Italian cappuccino", Arrays.asList(
            addon(11L, "Extra Shot", 8d),
            addon(12L, "Oat Milk", 6d)
        )),
        item(5L, "Matcha Latte", "Tea", 35d, "Ceremonial grade matcha", Arrays.asList(
            addon(12L, "Oat Milk", 6d),
            addon(16L, "Extra Matcha", 8d)
        )),
        item(6L, "Earl Grey", "Tea", 22d, "Bergamot-infused black tea", Collections.<AddOnDto>emptyList()),
        item(7L, "Fresh Orange Juice", "Juice", 30d, "Freshly squeezed", Collections.<AddOnDto>emptyList()),
        item(8L, "Mango Smoothie", "Juice", 38d, "Alphonso mango blend", Collections.<AddOnDto>emptyList()),
        item(9L, "Opera Cake", "Cake", 48d, "Coffee and almond sponge", Collections.<AddOnDto>emptyList()),
        item(10L, "Lemon Tart", "Cake", 42d, "Tangy creme brulee tart", Collections.<AddOnDto>emptyList()),
        item(11L, "Croissant", "Food", 28d, "Butter layered, baked daily", Arrays.asList(
            addon(17L, "Extra Cheese", 6d),
            addon(18L, "Extra Butter", 4d)
        )),
        item(12L, "Avocado Toast", "Food", 52d, "Sourdough with smashed avo", Arrays.asList(
            addon(19L, "Extra Chicken", 12d),
            addon(17L, "Extra Cheese", 6d),
            addon(20L, "Poached Egg", 8d)
        ))
    ));
  }

  private void seedUsers() {
    users.addAll(Arrays.asList(
        new UserDto(1L, "Lucas Andrade", "@admin", "Admin", true, now(), "LA", true),
        new UserDto(2L, "Mei Lin", "@manager", "Manager", true, now(), "ML", false),
        new UserDto(3L, "James Okafor", "@cashier1", "Cashier", true, now(), "JO", false),
        new UserDto(4L, "Sofia Reyes", "@cashier2", "Cashier", true, now(), "SR", false)
    ));
  }

  private void seedOrders() {
    orders.addAll(Arrays.asList(
        new OrderListItem("ORD-194", "2026-06-19 12:15", "Mei Lin", 3, 106d, "Cash", "Paid"),
        new OrderListItem("ORD-193", "2026-06-19 13:40", "Sofia Reyes", 4, 102d, "Card", "Paid"),
        new OrderListItem("ORD-192", "2026-06-19 14:34", "Mei Lin", 4, 96d, "Cash", "Paid"),
        new OrderListItem("ORD-191", "2026-06-19 17:44", "Sofia Reyes", 5, 155d, "Cash", "Paid"),
        new OrderListItem("ORD-190", "2026-06-19 12:43", "Sofia Reyes", 3, 76d, "Cash", "Paid"),
        new OrderListItem("ORD-189", "2026-06-19 17:50", "Mei Lin", 6, 276d, "Card", "Paid"),
        new OrderListItem("ORD-188", "2026-06-19 11:16", "Sofia Reyes", 2, 74d, "Card", "Paid"),
        new OrderListItem("ORD-187", "2026-06-19 08:05", "Mei Lin", 2, 60d, "Card", "Paid"),
        new OrderListItem("ORD-186", "2026-06-19 17:48", "Mei Lin", 1, 28d, "Card", "Paid"),
        new OrderListItem("ORD-1781833290345", "2026-06-19 11:41", "Lucas Andrade", 1, 23d, "Cash", "Paid")
    ));
  }

  private MenuItemDto item(Long id, String name, String category, Double basePrice, String description, List<AddOnDto> addOns) {
    return new MenuItemDto(id, name, category, basePrice, description, addOns, true, now(), now());
  }

  private AddOnDto addon(Long id, String name, Double price) {
    return new AddOnDto(id, name, "Custom", price);
  }

  private void replaceMenu(MenuItemDto updated) {
    menuItems.removeIf(item -> item.id.equals(updated.id));
    menuItems.add(updated);
    Collections.sort(menuItems, new Comparator<MenuItemDto>() {
      @Override
      public int compare(MenuItemDto left, MenuItemDto right) {
        return left.id.compareTo(right.id);
      }
    });
  }

  private List<AddOnDto> selectAddOns(MenuItemDto item, List<Long> selectedAddOnIds) {
    if (selectedAddOnIds == null || selectedAddOnIds.isEmpty()) {
      return Collections.<AddOnDto>emptyList();
    }
    List<AddOnDto> selected = new ArrayList<AddOnDto>();
    for (AddOnDto addOn : item.addOns) {
      if (selectedAddOnIds.contains(addOn.id)) {
        selected.add(addOn);
      }
    }
    return selected;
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

  private String initials(String fullName) {
    String[] parts = fullName == null ? new String[0] : fullName.trim().split("\\s+");
    StringBuilder builder = new StringBuilder();
    for (int index = 0; index < parts.length && index < 2; index++) {
      if (!parts[index].isEmpty()) {
        builder.append(Character.toUpperCase(parts[index].charAt(0)));
      }
    }
    return builder.toString();
  }

  private String now() {
    return LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
  }
}
