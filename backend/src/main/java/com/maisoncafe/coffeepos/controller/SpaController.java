package com.maisoncafe.coffeepos.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {
  @GetMapping(value = {
      "/",
      "/login",
      "/dashboard",
      "/new-order",
      "/order-history",
      "/daily-report",
      "/menu",
      "/add-ons",
      "/users",
      "/settings"
  })
  public String forwardToIndex() {
    return "forward:/index.html";
  }
}
