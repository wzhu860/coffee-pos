package com.maisoncafe.coffeepos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "company_profile")
public class CompanyProfileEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Column(nullable = false)
  public String companyName;

  @Column(nullable = false, length = 1000)
  public String address;

  @Column(nullable = false)
  public String phone;

  @Column(nullable = false)
  public String abn;

  @Column(nullable = false)
  public LocalDateTime createdAt;

  @Column(nullable = false)
  public LocalDateTime updatedAt;

  protected CompanyProfileEntity() {
  }

  public CompanyProfileEntity(String companyName, String address, String phone, String abn) {
    this.companyName = companyName;
    this.address = address;
    this.phone = phone;
    this.abn = abn;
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
