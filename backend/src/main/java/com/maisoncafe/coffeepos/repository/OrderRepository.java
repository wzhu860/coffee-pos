package com.maisoncafe.coffeepos.repository;

import com.maisoncafe.coffeepos.entity.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<OrderEntity, String> {
  List<OrderEntity> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

  long countByCashierId(Long cashierId);
}
