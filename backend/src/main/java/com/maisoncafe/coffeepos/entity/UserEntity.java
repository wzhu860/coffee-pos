package com.maisoncafe.coffeepos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "app_users")
public class UserEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;

  @Column(nullable = false)
  public String fullName;

  @Column(nullable = false, unique = true)
  public String username;

  @Column(nullable = false)
  public String password;

  @Column(nullable = false)
  public String role;

  @Column(nullable = false)
  public Boolean active = Boolean.TRUE;

  @Column(nullable = false)
  public LocalDateTime createdAt;

  protected UserEntity() {
  }

  public UserEntity(String fullName, String username, String password, String role, Boolean active) {
    this.fullName = fullName;
    this.username = username;
    this.password = password;
    this.role = role;
    this.active = active;
  }

  @PrePersist
  public void onCreate() {
    if (createdAt == null) {
      createdAt = LocalDateTime.now();
    }
  }
}
