package com.maisoncafe.coffeepos.dto;

public class PrinterInfoDto {
  public String name;
  public Boolean defaultPrinter;

  public PrinterInfoDto() {
  }

  public PrinterInfoDto(String name, Boolean defaultPrinter) {
    this.name = name;
    this.defaultPrinter = defaultPrinter;
  }
}
