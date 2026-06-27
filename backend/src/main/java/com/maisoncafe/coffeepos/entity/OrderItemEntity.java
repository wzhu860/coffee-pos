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
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "order_items")
public class OrderItemEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "order_id", nullable = false)
  public OrderEntity order;

  @ManyToOne(fetch = FetchType.EAGER)
  @JoinColumn(name = "menu_item_id", nullable = false)
  public MenuItemEntity menuItem;

  @Column(nullable = false)
  public Integer quantity;

  @Column(nullable = false)
  public Double basePrice;

  @Column(nullable = false)
  public Double subtotal;

  @ManyToMany(fetch = FetchType.EAGER)
  @JoinTable(
      name = "order_item_add_ons",
      joinColumns = @JoinColumn(name = "order_item_id"),
      inverseJoinColumns = @JoinColumn(name = "add_on_id")
  )
  public Set<AddOnEntity> selectedAddOns = new LinkedHashSet<AddOnEntity>();

  protected OrderItemEntity() {
  }

  public OrderItemEntity(OrderEntity order, MenuItemEntity menuItem, Integer quantity, Double basePrice, Double subtotal) {
    this.order = order;
    this.menuItem = menuItem;
    this.quantity = quantity;
    this.basePrice = basePrice;
    this.subtotal = subtotal;
  }
}
