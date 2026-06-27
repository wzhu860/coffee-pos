package com.maisoncafe.coffeepos.repository;

import com.maisoncafe.coffeepos.entity.CompanyProfileEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyProfileRepository extends JpaRepository<CompanyProfileEntity, Long> {
}
