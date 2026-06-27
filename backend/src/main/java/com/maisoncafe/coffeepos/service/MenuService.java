package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.AddOnDto;
import com.maisoncafe.coffeepos.dto.MenuItemDto;
import com.maisoncafe.coffeepos.dto.MenuItemRequest;
import com.maisoncafe.coffeepos.entity.AddOnEntity;
import com.maisoncafe.coffeepos.entity.MenuItemEntity;
import com.maisoncafe.coffeepos.mapper.CoffeePosMapper;
import com.maisoncafe.coffeepos.repository.AddOnRepository;
import com.maisoncafe.coffeepos.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional
public class MenuService {
  private final MenuItemRepository menuItemRepository;
  private final AddOnRepository addOnRepository;

  public MenuService(MenuItemRepository menuItemRepository, AddOnRepository addOnRepository) {
    this.menuItemRepository = menuItemRepository;
    this.addOnRepository = addOnRepository;
  }

  @Transactional(readOnly = true)
  public List<MenuItemDto> list(String category, String search) {
    List<MenuItemEntity> entities = menuItemRepository.findAll();
    List<MenuItemDto> result = new ArrayList<MenuItemDto>();

    for (MenuItemEntity entity : entities) {
      boolean matchesCategory = category == null || category.trim().isEmpty() || "All".equalsIgnoreCase(category) || entity.category.equalsIgnoreCase(category);
      boolean matchesSearch = search == null || search.trim().isEmpty()
          || entity.name.toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT))
          || (entity.description != null && entity.description.toLowerCase(Locale.ROOT).contains(search.toLowerCase(Locale.ROOT)));
      if (matchesCategory && matchesSearch) {
        result.add(CoffeePosMapper.toMenuItemDto(entity));
      }
    }
    return result;
  }

  @Transactional(readOnly = true)
  public MenuItemDto getById(Long id) {
    MenuItemEntity entity = menuItemRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
    return CoffeePosMapper.toMenuItemDto(entity);
  }

  public MenuItemDto create(MenuItemRequest request) {
    MenuItemEntity entity = new MenuItemEntity(
        request.name,
        request.category,
        roundMoney(request.basePrice),
        request.description,
        request.available == null || request.available
    );
    entity.addOns = resolveAddOns(request.addOns);
    return CoffeePosMapper.toMenuItemDto(menuItemRepository.save(entity));
  }

  public MenuItemDto update(Long id, MenuItemRequest request) {
    MenuItemEntity entity = menuItemRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
    entity.name = request.name;
    entity.category = request.category;
    entity.basePrice = roundMoney(request.basePrice);
    entity.description = request.description;
    entity.available = request.available == null || request.available;
    entity.addOns = resolveAddOns(request.addOns);
    return CoffeePosMapper.toMenuItemDto(menuItemRepository.save(entity));
  }

  public void delete(Long id) {
    MenuItemEntity entity = menuItemRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));

    if (Boolean.TRUE.equals(entity.available)) {
      entity.available = Boolean.FALSE;
      menuItemRepository.save(entity);
    }
  }

  private LinkedHashSet<AddOnEntity> resolveAddOns(List<AddOnDto> addOns) {
    LinkedHashSet<AddOnEntity> resolved = new LinkedHashSet<AddOnEntity>();
    if (addOns == null) {
      return resolved;
    }

    for (AddOnDto addOn : addOns) {
      AddOnEntity entity = null;
      if (addOn.id != null) {
        Optional<AddOnEntity> byId = addOnRepository.findById(addOn.id);
        if (byId.isPresent()) {
          entity = byId.get();
        }
      }
      if (entity == null && addOn.name != null) {
        Optional<AddOnEntity> byName = addOnRepository.findByName(addOn.name);
        if (byName.isPresent()) {
          entity = byName.get();
        }
      }
      if (entity == null) {
        entity = addOnRepository.save(new AddOnEntity(addOn.name, addOn.groupName == null ? "Custom" : addOn.groupName, roundMoney(addOn.price)));
      }
      resolved.add(entity);
    }
    return resolved;
  }

  private Double roundMoney(Double value) {
    if (value == null) {
      return null;
    }
    return Math.round(value * 100.0d) / 100.0d;
  }
}
