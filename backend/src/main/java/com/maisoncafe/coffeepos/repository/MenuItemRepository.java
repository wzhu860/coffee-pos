package com.maisoncafe.coffeepos.repository;

import com.maisoncafe.coffeepos.entity.MenuItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItemEntity, Long> {
  List<MenuItemEntity> findByCategoryIgnoreCase(String category);

  @Query("select count(distinct m) from MenuItemEntity m join m.addOns a where a.id = :addOnId")
  long countByAddOns_Id(@Param("addOnId") Long addOnId);
}
