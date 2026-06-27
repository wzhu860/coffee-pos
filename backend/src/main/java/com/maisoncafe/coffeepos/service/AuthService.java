package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.LoginRequest;
import com.maisoncafe.coffeepos.dto.UserDto;
import com.maisoncafe.coffeepos.entity.UserEntity;
import com.maisoncafe.coffeepos.exception.ForbiddenException;
import com.maisoncafe.coffeepos.exception.UnauthorizedException;
import com.maisoncafe.coffeepos.mapper.CoffeePosMapper;
import com.maisoncafe.coffeepos.repository.UserRepository;
import com.maisoncafe.coffeepos.security.PasswordHashingService;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
@Transactional
public class AuthService {
  public static final String AUTH_SESSION_KEY = "coffee-pos-auth-user-id";

  private final UserRepository userRepository;

  public AuthService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  public UserDto login(LoginRequest request, HttpSession session) {
    UserEntity user = userRepository.findByUsername(request.username)
        .orElseThrow(() -> new UnauthorizedException("Invalid username or password"));
    if (!Boolean.TRUE.equals(user.active)) {
      throw new UnauthorizedException("Account is inactive");
    }
    if (!PasswordHashingService.matches(request.password, user.password)) {
      throw new UnauthorizedException("Invalid username or password");
    }
    session.setAttribute(AUTH_SESSION_KEY, user.id);
    session.setMaxInactiveInterval(60 * 60 * 8);
    return CoffeePosMapper.toUserDto(user);
  }

  @Transactional(readOnly = true)
  public UserDto currentUser(HttpSession session) {
    Long userId = (Long) session.getAttribute(AUTH_SESSION_KEY);
    if (userId == null) {
      throw new UnauthorizedException("Not signed in");
    }
    UserEntity user = userRepository.findById(userId)
        .orElseThrow(() -> new UnauthorizedException("Not signed in"));
    if (!Boolean.TRUE.equals(user.active)) {
      throw new UnauthorizedException("Account is inactive");
    }
    return CoffeePosMapper.toUserDto(user);
  }

  @Transactional(readOnly = true)
  public UserDto currentUserOrNull(HttpSession session) {
    if (session == null) {
      return null;
    }

    Long userId = (Long) session.getAttribute(AUTH_SESSION_KEY);
    if (userId == null) {
      return null;
    }

    UserEntity user = userRepository.findById(userId).orElse(null);
    if (user == null || !Boolean.TRUE.equals(user.active)) {
      return null;
    }

    return CoffeePosMapper.toUserDto(user);
  }

  public void logout(HttpSession session) {
    if (session != null) {
      session.invalidate();
    }
  }

  @Transactional(readOnly = true)
  public UserEntity requireCurrentUserEntity(HttpSession session) {
    Long userId = requireCurrentUserId(session);
    UserEntity user = userRepository.findById(userId)
        .orElseThrow(() -> new UnauthorizedException("Not signed in"));
    if (!Boolean.TRUE.equals(user.active)) {
      throw new UnauthorizedException("Account is inactive");
    }
    return user;
  }

  public void requireAnyRole(HttpSession session, String... allowedRoles) {
    UserEntity user = requireCurrentUserEntity(session);
    if (allowedRoles == null || allowedRoles.length == 0) {
      return;
    }

    List<String> allowed = Arrays.asList(allowedRoles);
    if (!allowed.contains(user.role)) {
      throw new ForbiddenException("You do not have permission to perform this action");
    }
  }

  private Long requireCurrentUserId(HttpSession session) {
    if (session == null) {
      throw new UnauthorizedException("Not signed in");
    }
    Long userId = (Long) session.getAttribute(AUTH_SESSION_KEY);
    if (userId == null) {
      throw new UnauthorizedException("Not signed in");
    }
    return userId;
  }
}
