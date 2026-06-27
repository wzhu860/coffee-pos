package com.maisoncafe.coffeepos.repository;

import com.maisoncafe.coffeepos.entity.AddOnCategoryRuleEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AddOnCategoryRuleRepository extends JpaRepository<AddOnCategoryRuleEntity, Long> {
  Optional<AddOnCategoryRuleEntity> findByCategoryIgnoreCase(String category);
}
