package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.entity.AddOnEntity;
import com.maisoncafe.coffeepos.service.AddOnCategoryRuleService;
import com.maisoncafe.coffeepos.entity.MenuItemEntity;
import com.maisoncafe.coffeepos.entity.OrderEntity;
import com.maisoncafe.coffeepos.entity.OrderItemEntity;
import com.maisoncafe.coffeepos.entity.CompanyProfileEntity;
import com.maisoncafe.coffeepos.entity.UserEntity;
import com.maisoncafe.coffeepos.repository.CompanyProfileRepository;
import com.maisoncafe.coffeepos.repository.AddOnRepository;
import com.maisoncafe.coffeepos.repository.MenuItemRepository;
import com.maisoncafe.coffeepos.repository.OrderRepository;
import com.maisoncafe.coffeepos.repository.UserRepository;
import com.maisoncafe.coffeepos.security.PasswordHashingService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;

@Component
public class SeedDataInitializer implements CommandLineRunner {
  private final AddOnRepository addOnRepository;
  private final MenuItemRepository menuItemRepository;
  private final CompanyProfileRepository companyProfileRepository;
  private final UserRepository userRepository;
  private final OrderRepository orderRepository;
  private final AddOnCategoryRuleService addOnCategoryRuleService;

  public SeedDataInitializer(
      AddOnRepository addOnRepository,
      MenuItemRepository menuItemRepository,
      CompanyProfileRepository companyProfileRepository,
      UserRepository userRepository,
      OrderRepository orderRepository,
      AddOnCategoryRuleService addOnCategoryRuleService
  ) {
    this.addOnRepository = addOnRepository;
    this.menuItemRepository = menuItemRepository;
    this.companyProfileRepository = companyProfileRepository;
    this.userRepository = userRepository;
    this.orderRepository = orderRepository;
    this.addOnCategoryRuleService = addOnCategoryRuleService;
  }

  @Override
  public void run(String... args) {
    seedAddOns();
    seedAddOnRules();
    if (menuItemRepository.count() == 0) {
      seedMenu();
    }
    if (companyProfileRepository.count() == 0) {
      companyProfileRepository.save(new CompanyProfileEntity(
          "Maison Café",
          "88 High Street, Melbourne VIC 3000",
          "+61 2 5555 0198",
          "12 345 678 901"
      ));
    }
    if (userRepository.count() == 0) {
      seedUsers();
    }
    if (orderRepository.count() == 0) {
      seedOrders();
    }
  }

  private void seedAddOns() {
    syncAddOn("Extra Shot", "Shot", 8d);
    syncAddOn("Oat Milk", "Milk", 6d);
    syncAddOn("Almond Milk", "Milk", 6d);
    syncAddOn("Soy Milk", "Milk", 6d);
    syncAddOn("Skim milk", "Milk", 0d);
    syncAddOn("Vanilla Syrup", "Syrup", 5d);
    syncAddOn("Caramel Syrup", "Syrup", 5d);
    syncAddOn("Hazelnut Syrup", "Syrup", 5d);
    syncAddOn("Sweet Cream", "Milk", 7d);
    syncAddOn("Extra Matcha", "Tea", 8d);
    syncAddOn("Extra Cheese", "Topping", 6d);
    syncAddOn("Extra Butter", "Topping", 4d);
    syncAddOn("Extra Chicken", "Topping", 12d);
    syncAddOn("Poached Egg", "Topping", 8d);
  }

  private void seedAddOnRules() {
    addOnCategoryRuleService.seedIfEmpty("Coffee", Arrays.asList("Shot", "Milk", "Syrup"));
    addOnCategoryRuleService.seedIfEmpty("Tea", Arrays.asList("Milk", "Syrup", "Tea"));
    addOnCategoryRuleService.seedIfEmpty("Juice", Arrays.asList());
    addOnCategoryRuleService.seedIfEmpty("Cake", Arrays.asList());
    addOnCategoryRuleService.seedIfEmpty("Food", Arrays.asList("Topping"));
  }

  private void syncAddOn(String name, String groupName, Double price) {
    AddOnEntity entity = addOnRepository.findByName(name)
        .orElseGet(() -> new AddOnEntity(name, groupName, price));
    entity.name = name;
    entity.groupName = groupName;
    entity.price = price;
    addOnRepository.save(entity);
  }

  private void seedMenu() {
    menuItemRepository.saveAll(Arrays.asList(
        menu("Espresso", "Coffee", 18d, "Rich double shot espresso", true, "Extra Shot", "Oat Milk", "Vanilla Syrup"),
        menu("Flat White", "Coffee", 28d, "Velvety micro-foam latte", true, "Extra Shot", "Oat Milk", "Caramel Syrup"),
        menu("Cold Brew", "Coffee", 32d, "12-hour cold steeped", true, "Extra Shot", "Sweet Cream"),
        menu("Cappuccino", "Coffee", 30d, "Classic Italian cappuccino", true, "Extra Shot", "Oat Milk"),
        menu("Matcha Latte", "Tea", 35d, "Ceremonial grade matcha", true, "Oat Milk", "Extra Matcha"),
        menu("Earl Grey", "Tea", 22d, "Bergamot-infused black tea", true),
        menu("Fresh Orange Juice", "Juice", 30d, "Freshly squeezed", true),
        menu("Mango Smoothie", "Juice", 38d, "Alphonso mango blend", false),
        menu("Opera Cake", "Cake", 48d, "Coffee and almond sponge", true),
        menu("Lemon Tart", "Cake", 42d, "Tangy creme brulee tart", true),
        menu("Croissant", "Food", 28d, "Butter layered, baked daily", true, "Extra Cheese", "Extra Butter"),
        menu("Avocado Toast", "Food", 52d, "Sourdough with smashed avo", true, "Extra Chicken", "Extra Cheese", "Poached Egg")
    ));
  }

  private void seedUsers() {
    userRepository.saveAll(Arrays.asList(
        new UserEntity("Lucas Andrade", "@admin", PasswordHashingService.hash("admin123"), "Admin", true),
        new UserEntity("Mei Lin", "@manager", PasswordHashingService.hash("manager123"), "Manager", true),
        new UserEntity("James Okafor", "@cashier1", PasswordHashingService.hash("cashier123"), "Cashier", true),
        new UserEntity("Sofia Reyes", "@cashier2", PasswordHashingService.hash("cashier123"), "Cashier", true)
    ));
  }

  private void seedOrders() {
    saveOrder("ORD-194", "2026-06-19T12:15:00", 1L, "Mei Lin", 106d, "Cash", "Paid",
        line("Espresso", 3, 18d, 54d, "Extra Shot", "Oat Milk"));
    saveOrder("ORD-193", "2026-06-19T13:40:00", 2L, "Sofia Reyes", 102d, "Card", "Paid",
        line("Cappuccino", 2, 30d, 60d, "Oat Milk"), line("Earl Grey", 2, 22d, 44d));
    saveOrder("ORD-192", "2026-06-19T14:34:00", 1L, "Mei Lin", 96d, "Cash", "Paid",
        line("Flat White", 2, 28d, 56d, "Oat Milk"), line("Fresh Orange Juice", 1, 30d, 30d));
    saveOrder("ORD-191", "2026-06-19T17:44:00", 2L, "Sofia Reyes", 155d, "Cash", "Paid",
        line("Opera Cake", 3, 48d, 144d));
    saveOrder("ORD-190", "2026-06-19T12:43:00", 2L, "Sofia Reyes", 76d, "Cash", "Paid",
        line("Earl Grey", 2, 22d, 44d), line("Croissant", 1, 28d, 28d));
    saveOrder("ORD-189", "2026-06-19T17:50:00", 1L, "Mei Lin", 276d, "Card", "Paid",
        line("Cappuccino", 6, 30d, 180d), line("Lemon Tart", 2, 42d, 84d));
    saveOrder("ORD-188", "2026-06-19T11:16:00", 2L, "Sofia Reyes", 74d, "Card", "Paid",
        line("Flat White", 1, 28d, 28d), line("Earl Grey", 2, 22d, 44d));
    saveOrder("ORD-187", "2026-06-19T08:05:00", 1L, "Mei Lin", 60d, "Card", "Paid",
        line("Croissant", 2, 28d, 56d));
    saveOrder("ORD-186", "2026-06-19T17:48:00", 1L, "Mei Lin", 28d, "Card", "Paid",
        line("Earl Grey", 1, 22d, 22d));
    saveOrder("ORD-1781833290345", "2026-06-19T11:41:00", 1L, "Lucas Andrade", 23d, "Cash", "Paid",
        line("Fresh Orange Juice", 1, 30d, 30d));

    saveOrder("ORD-170", "2026-06-13T10:30:00", 1L, "Mei Lin", 1200d, "Cash", "Paid",
        line("Cappuccino", 40, 30d, 1200d));
    saveOrder("ORD-171", "2026-06-14T10:30:00", 2L, "Sofia Reyes", 1350d, "Cash", "Paid",
        line("Espresso", 75, 18d, 1350d));
    saveOrder("ORD-172", "2026-06-15T10:30:00", 1L, "Mei Lin", 1650d, "Card", "Paid",
        line("Cappuccino", 55, 30d, 1650d));
    saveOrder("ORD-173", "2026-06-16T10:30:00", 2L, "Sofia Reyes", 900d, "Cash", "Paid",
        line("Flat White", 30, 30d, 900d));
    saveOrder("ORD-174", "2026-06-17T10:30:00", 1L, "Mei Lin", 1020d, "Cash", "Paid",
        line("Cappuccino", 34, 30d, 1020d));
    saveOrder("ORD-175", "2026-06-18T10:30:00", 2L, "Sofia Reyes", 1060d, "Card", "Paid",
        line("Cold Brew", 33, 32d, 1056d));
    saveOrder("ORD-176", "2026-06-19T18:15:00", 3L, "Lucas Andrade", 980d, "Cash", "Paid",
        line("Avocado Toast", 14, 52d, 728d), line("Fresh Orange Juice", 8, 30d, 240d));
  }

  private MenuItemEntity menu(String name, String category, Double basePrice, String description, Boolean available, String... addOnNames) {
    MenuItemEntity entity = new MenuItemEntity(name, category, basePrice, description, available);
    entity.addOns = new LinkedHashSet<AddOnEntity>();
    for (String addOnName : addOnNames) {
      Optional<AddOnEntity> addOn = addOnRepository.findByName(addOnName);
      if (addOn.isPresent()) {
        entity.addOns.add(addOn.get());
      }
    }
    return entity;
  }

  private void saveOrder(String id, String createdAt, Long cashierId, String cashierName, Double total, String paymentMethod, String status, OrderLineSeed... lines) {
    OrderEntity order = new OrderEntity(id);
    order.cashierId = cashierId;
    order.cashierName = cashierName;
    order.total = total;
    order.paymentMethod = paymentMethod;
    order.status = status;
    order.createdAt = LocalDateTime.parse(createdAt);
    order.gstRate = 0.1d;
    order.gstAmount = Math.round(total * 0.1d * 100.0) / 100.0;
    order.orderNote = "";
    order.abn = "";
    order.items = new java.util.ArrayList<OrderItemEntity>();

    for (OrderLineSeed seed : lines) {
      MenuItemEntity menuItem = menuItemRepository.findAll().stream()
          .filter(item -> item.name.equals(seed.name))
          .findFirst()
          .orElseThrow(() -> new IllegalStateException("Missing menu item " + seed.name));
      OrderItemEntity orderItem = new OrderItemEntity(order, menuItem, seed.quantity, seed.basePrice, seed.subtotal);
      orderItem.selectedAddOns = new LinkedHashSet<AddOnEntity>();
      for (String addOnName : seed.addOnNames) {
        Optional<AddOnEntity> addOn = addOnRepository.findByName(addOnName);
        if (addOn.isPresent()) {
          orderItem.selectedAddOns.add(addOn.get());
        }
      }
      order.items.add(orderItem);
    }

    orderRepository.save(order);
  }

  private OrderLineSeed line(String name, Integer quantity, Double basePrice, Double subtotal, String... addOnNames) {
    return new OrderLineSeed(name, quantity, basePrice, subtotal, addOnNames);
  }

  private static class OrderLineSeed {
    final String name;
    final Integer quantity;
    final Double basePrice;
    final Double subtotal;
    final List<String> addOnNames;

    OrderLineSeed(String name, Integer quantity, Double basePrice, Double subtotal, String... addOnNames) {
      this.name = name;
      this.quantity = quantity;
      this.basePrice = basePrice;
      this.subtotal = subtotal;
      this.addOnNames = Arrays.asList(addOnNames);
    }
  }
}
