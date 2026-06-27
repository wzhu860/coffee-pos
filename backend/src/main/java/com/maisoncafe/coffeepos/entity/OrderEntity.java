package com.maisoncafe.coffeepos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class OrderEntity {
  @Id
  @Column(length = 40)
  public String id;

  @Column(nullable = false)
  public Long cashierId;

  @Column(nullable = false)
  public String cashierName;

  @Column(nullable = false)
  public Double total;

  @Column(nullable = false)
  public String paymentMethod;

  @Column(nullable = false)
  public String status;

  @Column(length = 1000)
  public String orderNote;

  @Column(nullable = false)
  public LocalDateTime createdAt;

  @Column(nullable = false)
  public Double gstRate;

  @Column(nullable = false)
  public Double gstAmount;

  @Column
  public String abn;

  @OneToMany(mappedBy = "order", fetch = FetchType.EAGER, cascade = jakarta.persistence.CascadeType.ALL, orphanRemoval = true)
  public List<OrderItemEntity> items = new ArrayList<OrderItemEntity>();

  protected OrderEntity() {
  }

  public OrderEntity(String id) {
    this.id = id;
  }

  @PrePersist
  public void onCreate() {
    if (createdAt == null) {
      createdAt = LocalDateTime.now();
    }
  }
}
