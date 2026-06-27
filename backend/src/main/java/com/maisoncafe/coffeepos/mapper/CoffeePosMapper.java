package com.maisoncafe.coffeepos.mapper;

import com.maisoncafe.coffeepos.dto.AddOnDto;
import com.maisoncafe.coffeepos.dto.OrderLineResponse;
import com.maisoncafe.coffeepos.dto.OrderListItem;
import com.maisoncafe.coffeepos.dto.OrderResponse;
import com.maisoncafe.coffeepos.dto.PaymentSummary;
import com.maisoncafe.coffeepos.dto.MenuItemDto;
import com.maisoncafe.coffeepos.dto.UserDto;
import com.maisoncafe.coffeepos.dto.CompanyProfileDto;
import com.maisoncafe.coffeepos.dto.AddOnCategoryRuleDto;
import com.maisoncafe.coffeepos.entity.AddOnEntity;
import com.maisoncafe.coffeepos.entity.CompanyProfileEntity;
import com.maisoncafe.coffeepos.entity.AddOnCategoryRuleEntity;
import com.maisoncafe.coffeepos.entity.MenuItemEntity;
import com.maisoncafe.coffeepos.entity.OrderEntity;
import com.maisoncafe.coffeepos.entity.OrderItemEntity;
import com.maisoncafe.coffeepos.entity.UserEntity;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

public final class CoffeePosMapper {
  private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

  private CoffeePosMapper() {
  }

  public static AddOnDto toAddOnDto(AddOnEntity entity) {
    return new AddOnDto(entity.id, entity.name, entity.groupName, entity.price);
  }

  public static AddOnCategoryRuleDto toAddOnCategoryRuleDto(AddOnCategoryRuleEntity entity) {
    return new AddOnCategoryRuleDto(
        entity.id,
        entity.category,
        split(entity.allowedGroupsCsv),
        format(entity.createdAt),
        format(entity.updatedAt)
    );
  }

  public static MenuItemDto toMenuItemDto(MenuItemEntity entity) {
    List<AddOnDto> addOnDtos = new ArrayList<AddOnDto>();
    for (AddOnEntity addOn : entity.addOns) {
      addOnDtos.add(toAddOnDto(addOn));
    }
    return new MenuItemDto(
        entity.id,
        entity.name,
        entity.category,
        entity.basePrice,
        entity.description,
        addOnDtos,
        entity.available,
        format(entity.createdAt),
        format(entity.updatedAt)
    );
  }

  public static UserDto toUserDto(UserEntity entity) {
    return new UserDto(
        entity.id,
        entity.fullName,
        entity.username,
        entity.role,
        entity.active,
        format(entity.createdAt),
        initials(entity.fullName),
        "Admin".equalsIgnoreCase(entity.role)
    );
  }

  public static CompanyProfileDto toCompanyProfileDto(CompanyProfileEntity entity) {
    return new CompanyProfileDto(
        entity.id,
        entity.companyName,
        entity.address,
        entity.phone,
        entity.abn,
        format(entity.createdAt),
        format(entity.updatedAt)
    );
  }

  public static OrderListItem toOrderListItem(OrderEntity entity) {
    return new OrderListItem(
        entity.id,
        formatForDisplay(entity.createdAt),
        entity.cashierName,
        entity.items == null ? 0 : entity.items.size(),
        entity.total,
        entity.paymentMethod,
        entity.status
    );
  }

  public static OrderResponse toOrderResponse(OrderEntity entity) {
    List<OrderLineResponse> lines = new ArrayList<OrderLineResponse>();
    if (entity.items != null) {
      for (OrderItemEntity item : entity.items) {
        List<AddOnDto> selectedAddOns = new ArrayList<AddOnDto>();
        if (item.selectedAddOns != null) {
          for (AddOnEntity addOn : item.selectedAddOns) {
            selectedAddOns.add(toAddOnDto(addOn));
          }
        }
        lines.add(new OrderLineResponse(
        item.menuItem.id,
        item.menuItem.name,
        item.quantity,
        item.basePrice,
        selectedAddOns,
        item.subtotal
        ));
      }
    }

    return new OrderResponse(
        entity.id,
        lines,
        entity.cashierId,
        entity.cashierName,
        entity.total,
        entity.paymentMethod,
        new PaymentSummary(entity.abn == null ? "" : entity.abn, entity.gstRate, entity.gstAmount),
        entity.status,
        entity.orderNote,
        format(entity.createdAt)
    );
  }

  public static String initials(String fullName) {
    if (fullName == null || fullName.trim().isEmpty()) {
      return "";
    }
    String[] parts = fullName.trim().split("\\s+");
    StringBuilder builder = new StringBuilder();
    for (int index = 0; index < parts.length && index < 2; index++) {
      if (!parts[index].isEmpty()) {
        builder.append(Character.toUpperCase(parts[index].charAt(0)));
      }
    }
    return builder.toString();
  }

  public static String format(LocalDateTime dateTime) {
    if (dateTime == null) {
      return null;
    }
    return DATE_TIME_FORMATTER.format(dateTime);
  }

  public static String formatForDisplay(LocalDateTime dateTime) {
    if (dateTime == null) {
      return "";
    }
    return dateTime.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));
  }

  public static Set<Long> addOnIds(List<AddOnEntity> addOns) {
    return addOns.stream().map(addOn -> addOn.id).collect(Collectors.toSet());
  }

  private static List<String> split(String csv) {
    List<String> result = new ArrayList<String>();
    if (csv == null || csv.trim().isEmpty()) {
      return result;
    }
    for (String value : csv.split(",")) {
      String trimmed = value.trim();
      if (!trimmed.isEmpty()) {
        result.add(trimmed);
      }
    }
    return result;
  }
}
