package com.maisoncafe.coffeepos.api;

public class ApiResponse<T> {
  public int code;
  public String message;
  public T data;

  public ApiResponse() {
  }

  public ApiResponse(int code, String message, T data) {
    this.code = code;
    this.message = message;
    this.data = data;
  }

  public static <T> ApiResponse<T> success(T data) {
    return new ApiResponse<T>(200, "success", data);
  }

  public static <T> ApiResponse<T> success(String message, T data) {
    return new ApiResponse<T>(200, message, data);
  }
}
