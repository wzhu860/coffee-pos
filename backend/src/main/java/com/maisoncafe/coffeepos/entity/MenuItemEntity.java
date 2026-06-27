package com.maisoncafe.coffeepos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "menu_items")
public class MenuItemEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Column(nullable = false)
  public String name;

  @Column(nullable = false)
  public String category;

  @Column(nullable = false)
  public Double basePrice;

  @Column(length = 1000)
  public String description;

  @Column(nullable = false)
  public Boolean available = Boolean.TRUE;

  @Column(nullable = false)
  public LocalDateTime createdAt;

  @Column(nullable = false)
  public LocalDateTime updatedAt;

  @ManyToMany(fetch = FetchType.EAGER)
  @JoinTable(
      name = "menu_item_add_ons",
      joinColumns = @JoinColumn(name = "menu_item_id"),
      inverseJoinColumns = @JoinColumn(name = "add_on_id")
  )
  public Set<AddOnEntity> addOns = new LinkedHashSet<AddOnEntity>();

  protected MenuItemEntity() {
  }

  public MenuItemEntity(String name, String category, Double basePrice, String description, Boolean available) {
    this.name = name;
    this.category = category;
    this.basePrice = basePrice;
    this.description = description;
    this.available = available;
  }

  @PrePersist
  public void onCreate() {
    LocalDateTime now = LocalDateTime.now();
    createdAt = now;
    updatedAt = now;
  }

  @PreUpdate
  public void onUpdate() {
    updatedAt = LocalDateTime.now();
  }
}
