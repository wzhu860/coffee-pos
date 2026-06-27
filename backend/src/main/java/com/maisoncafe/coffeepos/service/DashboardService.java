package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.CategoryRevenueDto;
import com.maisoncafe.coffeepos.dto.DashboardStatsDto;
import com.maisoncafe.coffeepos.dto.RevenuePointDto;
import com.maisoncafe.coffeepos.dto.TopItemDto;
import com.maisoncafe.coffeepos.entity.OrderEntity;
import com.maisoncafe.coffeepos.entity.OrderItemEntity;
import com.maisoncafe.coffeepos.repository.MenuItemRepository;
import com.maisoncafe.coffeepos.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
@Transactional(readOnly = true)
public class DashboardService {
  private final OrderRepository orderRepository;
  private final MenuItemRepository menuItemRepository;

  public DashboardService(OrderRepository orderRepository, MenuItemRepository menuItemRepository) {
    this.orderRepository = orderRepository;
    this.menuItemRepository = menuItemRepository;
  }

  public DashboardStatsDto stats() {
    List<OrderEntity> orders = orderRepository.findAll();
    if (orders.isEmpty()) {
      return emptyStats();
    }

    LocalDate latestDate = latestOrderDate(orders);
    List<OrderEntity> todayOrders = filterByDate(orders, latestDate);

    double todayRevenue = sumRevenue(todayOrders);
    int todayOrderCount = todayOrders.size();
    double avgOrderValue = todayOrderCount == 0 ? 0d : todayRevenue / todayOrderCount;
    int itemsSold = sumItems(todayOrders);
    int menuItemCount = (int) menuItemRepository.count();

    return new DashboardStatsDto(
        todayRevenue,
        todayOrderCount,
        avgOrderValue,
        menuItemCount,
        itemsSold,
        weeklyRevenue(orders),
        salesByCategory(todayOrders),
        topItems(todayOrders)
    );
  }

  public List<RevenuePointDto> weeklyRevenue() {
    return weeklyRevenue(orderRepository.findAll());
  }

  private DashboardStatsDto emptyStats() {
    return new DashboardStatsDto(
        0d,
        0,
        0d,
        (int) menuItemRepository.count(),
        0,
        Collections.<RevenuePointDto>emptyList(),
        Collections.<CategoryRevenueDto>emptyList(),
        Collections.<TopItemDto>emptyList()
    );
  }

  private List<RevenuePointDto> weeklyRevenue(List<OrderEntity> orders) {
    Map<LocalDate, Double> byDate = new TreeMap<LocalDate, Double>();
    for (OrderEntity order : orders) {
      if (order.createdAt == null) {
        continue;
      }
      LocalDate date = order.createdAt.toLocalDate();
      Double current = byDate.get(date);
      byDate.put(date, current == null ? order.total : current + order.total);
    }

    List<RevenuePointDto> result = new ArrayList<RevenuePointDto>();
    for (Map.Entry<LocalDate, Double> entry : byDate.entrySet()) {
      result.add(new RevenuePointDto(entry.getKey().format(DateTimeFormatter.ofPattern("MM-dd")), entry.getValue()));
    }
    return result;
  }

  private List<CategoryRevenueDto> salesByCategory(List<OrderEntity> orders) {
    Map<String, Double> revenueByCategory = new LinkedHashMap<String, Double>();
    Map<String, Integer> percentageByCategory = new LinkedHashMap<String, Integer>();

    for (OrderEntity order : orders) {
      for (OrderItemEntity item : order.items) {
        String category = item.menuItem.category;
        Double current = revenueByCategory.get(category);
        revenueByCategory.put(category, current == null ? item.subtotal : current + item.subtotal);
      }
    }

    double totalRevenue = 0d;
    for (Double revenue : revenueByCategory.values()) {
      totalRevenue += revenue;
    }

    List<CategoryRevenueDto> result = new ArrayList<CategoryRevenueDto>();
    for (Map.Entry<String, Double> entry : revenueByCategory.entrySet()) {
      int percentage = totalRevenue == 0 ? 0 : (int) Math.round(entry.getValue() * 100.0 / totalRevenue);
      percentageByCategory.put(entry.getKey(), percentage);
      result.add(new CategoryRevenueDto(entry.getKey(), entry.getValue(), percentage));
    }
    return result;
  }

  private List<TopItemDto> topItems(List<OrderEntity> orders) {
    Map<String, Integer> soldByName = new HashMap<String, Integer>();
    Map<String, Double> revenueByName = new HashMap<String, Double>();

    for (OrderEntity order : orders) {
      for (OrderItemEntity item : order.items) {
        String name = item.menuItem.name;
        Integer currentSold = soldByName.get(name);
        Double currentRevenue = revenueByName.get(name);
        soldByName.put(name, currentSold == null ? item.quantity : currentSold + item.quantity);
        revenueByName.put(name, currentRevenue == null ? item.subtotal : currentRevenue + item.subtotal);
      }
    }

    List<TopItemDto> result = new ArrayList<TopItemDto>();
    for (Map.Entry<String, Integer> entry : soldByName.entrySet()) {
      result.add(new TopItemDto(entry.getKey(), entry.getValue(), revenueByName.get(entry.getKey())));
    }

    Collections.sort(result, (left, right) -> {
      int soldCompare = right.sold.compareTo(left.sold);
      if (soldCompare != 0) {
        return soldCompare;
      }
      return right.revenue.compareTo(left.revenue);
    });
    return result.size() > 5 ? result.subList(0, 5) : result;
  }

  private List<OrderEntity> filterByDate(List<OrderEntity> orders, LocalDate date) {
    List<OrderEntity> result = new ArrayList<OrderEntity>();
    for (OrderEntity order : orders) {
      if (order.createdAt != null && order.createdAt.toLocalDate().equals(date)) {
        result.add(order);
      }
    }
    return result;
  }

  private double sumRevenue(List<OrderEntity> orders) {
    double total = 0d;
    for (OrderEntity order : orders) {
      total += order.total;
    }
    return total;
  }

  private int sumItems(List<OrderEntity> orders) {
    int total = 0;
    for (OrderEntity order : orders) {
      for (OrderItemEntity item : order.items) {
        total += item.quantity;
      }
    }
    return total;
  }

  private LocalDate latestOrderDate(List<OrderEntity> orders) {
    LocalDate latest = orders.get(0).createdAt.toLocalDate();
    for (OrderEntity order : orders) {
      if (order.createdAt != null && order.createdAt.toLocalDate().isAfter(latest)) {
        latest = order.createdAt.toLocalDate();
      }
    }
    return latest;
  }
}
