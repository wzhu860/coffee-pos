package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.AddOnDto;
import com.maisoncafe.coffeepos.dto.AddOnRequest;
import com.maisoncafe.coffeepos.entity.AddOnEntity;
import com.maisoncafe.coffeepos.mapper.CoffeePosMapper;
import com.maisoncafe.coffeepos.exception.ConflictException;
import com.maisoncafe.coffeepos.repository.AddOnRepository;
import com.maisoncafe.coffeepos.repository.MenuItemRepository;
import com.maisoncafe.coffeepos.repository.OrderItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AddOnService {
  private final AddOnRepository addOnRepository;
  private final MenuItemRepository menuItemRepository;
  private final OrderItemRepository orderItemRepository;

  public AddOnService(
      AddOnRepository addOnRepository,
      MenuItemRepository menuItemRepository,
      OrderItemRepository orderItemRepository
  ) {
    this.addOnRepository = addOnRepository;
    this.menuItemRepository = menuItemRepository;
    this.orderItemRepository = orderItemRepository;
  }

  @Transactional(readOnly = true)
  public List<AddOnDto> list() {
    List<AddOnDto> result = new ArrayList<AddOnDto>();
    addOnRepository.findAllByOrderByGroupNameAscNameAsc().forEach(addOn -> result.add(CoffeePosMapper.toAddOnDto(addOn)));
    return result;
  }

  public AddOnDto create(AddOnRequest request) {
    AddOnEntity entity = new AddOnEntity(request.name.trim(), request.groupName.trim(), roundMoney(request.price));
    return CoffeePosMapper.toAddOnDto(addOnRepository.save(entity));
  }

  public AddOnDto update(Long id, AddOnRequest request) {
    AddOnEntity entity = addOnRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Add-on not found"));
    entity.name = request.name.trim();
    entity.groupName = request.groupName.trim();
    entity.price = roundMoney(request.price);
    return CoffeePosMapper.toAddOnDto(addOnRepository.save(entity));
  }

  public void delete(Long id) {
    if (!addOnRepository.existsById(id)) {
      throw new ResourceNotFoundException("Add-on not found");
    }

    long menuItemCount = menuItemRepository.countByAddOns_Id(id);
    long orderItemCount = orderItemRepository.countBySelectedAddOns_Id(id);
    if (menuItemCount > 0 || orderItemCount > 0) {
      throw new ConflictException(
          "This add-on is already used by " + menuItemCount + " menu item(s) and "
              + orderItemCount + " order item(s). Remove those references first."
      );
    }

    addOnRepository.deleteById(id);
  }

  private Double roundMoney(Double value) {
    if (value == null) {
      return null;
    }
    return Math.round(value * 100.0d) / 100.0d;
  }
}
