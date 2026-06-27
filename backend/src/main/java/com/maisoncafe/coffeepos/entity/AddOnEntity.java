package com.maisoncafe.coffeepos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "add_ons")
public class AddOnEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Column(nullable = false, unique = true)
  public String name;

  @Column(nullable = false)
  public String groupName;

  @Column(nullable = false)
  public Double price;

  @ManyToMany(mappedBy = "addOns", fetch = FetchType.LAZY)
  public Set<MenuItemEntity> menuItems = new LinkedHashSet<MenuItemEntity>();

  @ManyToMany(mappedBy = "selectedAddOns", fetch = FetchType.LAZY)
  public Set<OrderItemEntity> orderItems = new LinkedHashSet<OrderItemEntity>();

  protected AddOnEntity() {
  }

  public AddOnEntity(String name, String groupName, Double price) {
    this.name = name;
    this.groupName = groupName;
    this.price = price;
  }
}
