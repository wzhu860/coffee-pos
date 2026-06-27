package com.maisoncafe.coffeepos.repository;

import com.maisoncafe.coffeepos.entity.AddOnEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface AddOnRepository extends JpaRepository<AddOnEntity, Long> {
  Optional<AddOnEntity> findByName(String name);
  List<AddOnEntity> findAllByOrderByGroupNameAscNameAsc();
}
