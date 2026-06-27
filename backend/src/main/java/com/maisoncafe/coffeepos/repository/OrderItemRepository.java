package com.maisoncafe.coffeepos.repository;

import com.maisoncafe.coffeepos.entity.OrderItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrderItemRepository extends JpaRepository<OrderItemEntity, Long> {
  @Query("select count(oi) from OrderItemEntity oi where oi.menuItem.id = :menuItemId")
  long countByMenuItem_Id(@Param("menuItemId") Long menuItemId);

  @Query("select count(distinct oi) from OrderItemEntity oi join oi.selectedAddOns a where a.id = :addOnId")
  long countBySelectedAddOns_Id(@Param("addOnId") Long addOnId);
}
