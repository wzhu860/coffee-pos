package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.AddOnCategoryRuleDto;
import com.maisoncafe.coffeepos.dto.AddOnCategoryRuleRequest;
import com.maisoncafe.coffeepos.entity.AddOnCategoryRuleEntity;
import com.maisoncafe.coffeepos.mapper.CoffeePosMapper;
import com.maisoncafe.coffeepos.repository.AddOnCategoryRuleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class AddOnCategoryRuleService {
  private final AddOnCategoryRuleRepository repository;

  public AddOnCategoryRuleService(AddOnCategoryRuleRepository repository) {
    this.repository = repository;
  }

  @Transactional(readOnly = true)
  public List<AddOnCategoryRuleDto> list() {
    List<AddOnCategoryRuleDto> result = new ArrayList<AddOnCategoryRuleDto>();
    repository.findAll().forEach(rule -> result.add(CoffeePosMapper.toAddOnCategoryRuleDto(rule)));
    return result;
  }

  public List<AddOnCategoryRuleDto> replaceAll(List<AddOnCategoryRuleRequest> requests) {
    List<AddOnCategoryRuleEntity> persisted = new ArrayList<AddOnCategoryRuleEntity>();
    for (AddOnCategoryRuleRequest request : requests) {
      AddOnCategoryRuleEntity entity = repository.findByCategoryIgnoreCase(request.category.trim())
          .orElseGet(() -> new AddOnCategoryRuleEntity(request.category.trim(), ""));
      entity.category = request.category.trim();
      entity.allowedGroupsCsv = normalizeAllowedGroups(request.allowedGroups);
      persisted.add(repository.save(entity));
    }
    return persisted.stream().map(CoffeePosMapper::toAddOnCategoryRuleDto).collect(Collectors.toList());
  }

  @Transactional(readOnly = true)
  public List<String> allowedGroupsFor(String category) {
    if (category == null || category.trim().isEmpty()) {
      return new ArrayList<String>();
    }
    Optional<AddOnCategoryRuleEntity> entity = repository.findByCategoryIgnoreCase(category.trim());
    if (entity.isPresent()) {
      return splitAllowedGroups(entity.get().allowedGroupsCsv);
    }
    return new ArrayList<String>();
  }

  public void seedIfEmpty(String category, List<String> allowedGroups) {
    if (repository.findByCategoryIgnoreCase(category).isPresent()) {
      return;
    }
    repository.save(new AddOnCategoryRuleEntity(category, normalizeAllowedGroups(allowedGroups)));
  }

  private String normalizeAllowedGroups(List<String> groups) {
    if (groups == null || groups.isEmpty()) {
      return "";
    }
    LinkedHashSet<String> normalized = new LinkedHashSet<String>();
    for (String group : groups) {
      if (group != null && !group.trim().isEmpty()) {
        normalized.add(group.trim());
      }
    }
    return String.join(",", normalized);
  }

  private List<String> splitAllowedGroups(String csv) {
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
