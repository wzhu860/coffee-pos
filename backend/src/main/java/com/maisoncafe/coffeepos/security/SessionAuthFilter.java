package com.maisoncafe.coffeepos.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.maisoncafe.coffeepos.api.ApiResponse;
import com.maisoncafe.coffeepos.service.AuthService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

public class SessionAuthFilter extends OncePerRequestFilter {
  private final ObjectMapper objectMapper;

  public SessionAuthFilter(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    String path = request.getRequestURI();
    return !path.startsWith("/api/")
        || path.equals("/api/auth/login")
        || path.equals("/api/auth/logout")
        || path.equals("/api/auth/me")
        || path.equals("/api")
        || path.equals("/api/");
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    if (request.getMethod().equalsIgnoreCase("OPTIONS")) {
      applyCorsHeaders(request, response);
      response.setStatus(HttpServletResponse.SC_OK);
      return;
    }

    applyCorsHeaders(request, response);

    if (request.getSession(false) == null || request.getSession(false).getAttribute(AuthService.AUTH_SESSION_KEY) == null) {
      response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
      response.setCharacterEncoding(StandardCharsets.UTF_8.name());
      response.setContentType(MediaType.APPLICATION_JSON_VALUE);
      objectMapper.writeValue(response.getWriter(), new ApiResponse<Object>(401, "Unauthorized", null));
      return;
    }

    filterChain.doFilter(request, response);
  }

  private void applyCorsHeaders(HttpServletRequest request, HttpServletResponse response) {
    String origin = request.getHeader("Origin");
    if (origin == null || origin.isBlank()) {
      return;
    }
    if (isAllowedLocalOrigin(origin)) {
      response.setHeader("Access-Control-Allow-Origin", origin);
      response.setHeader("Access-Control-Allow-Credentials", "true");
      response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
      response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      response.setHeader("Vary", "Origin");
    }
  }

  private boolean isAllowedLocalOrigin(String origin) {
    return origin.startsWith("http://localhost:")
        || origin.startsWith("http://127.0.0.1:")
        || origin.startsWith("http://192.168.")
        || origin.startsWith("http://10.")
        || origin.matches("^http://172\\.(1[6-9]|2[0-9]|3[0-1])\\..*");
  }
}
