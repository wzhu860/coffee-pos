package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.CompanyProfileDto;
import com.maisoncafe.coffeepos.dto.CompanyProfileRequest;
import com.maisoncafe.coffeepos.entity.CompanyProfileEntity;
import com.maisoncafe.coffeepos.mapper.CoffeePosMapper;
import com.maisoncafe.coffeepos.repository.CompanyProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CompanyProfileService {
  private final CompanyProfileRepository companyProfileRepository;

  public CompanyProfileService(CompanyProfileRepository companyProfileRepository) {
    this.companyProfileRepository = companyProfileRepository;
  }

  @Transactional(readOnly = true)
  public CompanyProfileDto getCurrent() {
    return CoffeePosMapper.toCompanyProfileDto(resolveCurrent());
  }

  public CompanyProfileDto update(CompanyProfileRequest request) {
    CompanyProfileEntity entity = resolveCurrent();
    entity.companyName = request.companyName;
    entity.address = request.address;
    entity.phone = request.phone;
    entity.abn = request.abn;
    return CoffeePosMapper.toCompanyProfileDto(companyProfileRepository.save(entity));
  }

  private CompanyProfileEntity resolveCurrent() {
    if (!companyProfileRepository.findAll().isEmpty()) {
      return companyProfileRepository.findAll().get(0);
    }
    return companyProfileRepository.save(new CompanyProfileEntity(
        "Maison Café",
        "88 High Street, Melbourne VIC 3000",
        "+61 2 5555 0198",
        "12 345 678 901"
    ));
  }
}
