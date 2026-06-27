package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.CategoryDailyDto;
import com.maisoncafe.coffeepos.dto.DailyReportDto;
import com.maisoncafe.coffeepos.dto.HourlyRevenueDto;
import com.maisoncafe.coffeepos.dto.StaffPerformanceDto;
import com.maisoncafe.coffeepos.entity.OrderEntity;
import com.maisoncafe.coffeepos.entity.OrderItemEntity;
import com.maisoncafe.coffeepos.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class ReportService {
  private final OrderRepository orderRepository;

  public ReportService(OrderRepository orderRepository) {
    this.orderRepository = orderRepository;
  }

  public DailyReportDto daily(String dateInput) {
    LocalDate targetDate = parseDate(dateInput);
    List<OrderEntity> orders = orderRepository.findAll();
    List<OrderEntity> filtered = new ArrayList<OrderEntity>();
    for (OrderEntity order : orders) {
      if (order.createdAt != null && order.createdAt.toLocalDate().equals(targetDate)) {
        filtered.add(order);
      }
    }

    double totalRevenue = 0d;
    int totalOrders = filtered.size();
    int itemsSold = 0;
    Map<Integer, Double> revenueByHour = new LinkedHashMap<Integer, Double>();
    Map<String, Double> revenueByCategory = new LinkedHashMap<String, Double>();
    Map<String, Integer> pcsByCategory = new LinkedHashMap<String, Integer>();
    Map<String, Double> revenueByStaff = new LinkedHashMap<String, Double>();
    Map<String, Integer> ordersByStaff = new LinkedHashMap<String, Integer>();

    for (OrderEntity order : filtered) {
      totalRevenue += order.total;
      if (order.createdAt != null) {
        int hour = order.createdAt.getHour();
        Double currentHourRevenue = revenueByHour.get(hour);
        revenueByHour.put(hour, currentHourRevenue == null ? order.total : currentHourRevenue + order.total);
      }
      Double staffRevenue = revenueByStaff.get(order.cashierName);
      revenueByStaff.put(order.cashierName, staffRevenue == null ? order.total : staffRevenue + order.total);
      Integer staffOrders = ordersByStaff.get(order.cashierName);
      ordersByStaff.put(order.cashierName, staffOrders == null ? 1 : staffOrders + 1);

      for (OrderItemEntity item : order.items) {
        itemsSold += item.quantity;
        String category = item.menuItem.category;
        Double categoryRevenue = revenueByCategory.get(category);
        revenueByCategory.put(category, categoryRevenue == null ? item.subtotal : categoryRevenue + item.subtotal);
        Integer categoryPcs = pcsByCategory.get(category);
        pcsByCategory.put(category, categoryPcs == null ? item.quantity : categoryPcs + item.quantity);
      }
    }

    List<CategoryDailyDto> byCategory = new ArrayList<CategoryDailyDto>();
    for (Map.Entry<String, Double> entry : revenueByCategory.entrySet()) {
      byCategory.add(new CategoryDailyDto(entry.getKey(), entry.getValue(), pcsByCategory.get(entry.getKey())));
    }

    List<StaffPerformanceDto> staffPerformance = new ArrayList<StaffPerformanceDto>();
    long staffId = 1L;
    for (Map.Entry<String, Double> entry : revenueByStaff.entrySet()) {
      staffPerformance.add(new StaffPerformanceDto(staffId++, entry.getKey(), ordersByStaff.get(entry.getKey()), entry.getValue()));
    }

    List<HourlyRevenueDto> hourlyRevenue = new ArrayList<HourlyRevenueDto>();
    for (int hour = 8; hour <= 20; hour++) {
      Double hourRevenue = revenueByHour.get(hour);
      hourlyRevenue.add(new HourlyRevenueDto(String.format("%02d:00", hour), hourRevenue == null ? 0d : hourRevenue));
    }

    double avgOrderValue = totalOrders == 0 ? 0d : totalRevenue / totalOrders;

    return new DailyReportDto(
        targetDate.toString(),
        totalRevenue,
        totalOrders,
        avgOrderValue,
        itemsSold,
        hourlyRevenue,
        byCategory,
        staffPerformance
    );
  }

  private LocalDate parseDate(String input) {
    if (input == null || input.trim().isEmpty()) {
      List<OrderEntity> orders = orderRepository.findAll();
      LocalDate latest = LocalDate.now();
      for (OrderEntity order : orders) {
        if (order.createdAt != null && order.createdAt.toLocalDate().isAfter(latest)) {
          latest = order.createdAt.toLocalDate();
        }
      }
      return latest;
    }
    try {
      return LocalDate.parse(input);
    } catch (Exception ignored) {
      return LocalDate.parse(input, DateTimeFormatter.ofPattern("dd/MM/yyyy"));
    }
  }
}
