package com.maisoncafe.coffeepos.service;

import com.maisoncafe.coffeepos.dto.UserDto;
import com.maisoncafe.coffeepos.dto.UserRequest;
import com.maisoncafe.coffeepos.entity.UserEntity;
import com.maisoncafe.coffeepos.exception.ConflictException;
import com.maisoncafe.coffeepos.mapper.CoffeePosMapper;
import com.maisoncafe.coffeepos.repository.OrderRepository;
import com.maisoncafe.coffeepos.repository.UserRepository;
import com.maisoncafe.coffeepos.security.PasswordHashingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class UserService {
  private final UserRepository userRepository;
  private final OrderRepository orderRepository;

  public UserService(UserRepository userRepository, OrderRepository orderRepository) {
    this.userRepository = userRepository;
    this.orderRepository = orderRepository;
  }

  @Transactional(readOnly = true)
  public List<UserDto> list() {
    List<UserDto> result = new ArrayList<UserDto>();
    for (UserEntity entity : userRepository.findAll()) {
      result.add(CoffeePosMapper.toUserDto(entity));
    }
    return result;
  }

  public UserDto create(UserRequest request) {
    UserEntity entity = new UserEntity(
        request.fullName,
        request.username,
        request.password == null ? "" : PasswordHashingService.hash(request.password),
        request.role,
        request.active == null || request.active
    );
    return CoffeePosMapper.toUserDto(userRepository.save(entity));
  }

  public UserDto update(Long id, UserRequest request) {
    UserEntity entity = userRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    entity.fullName = request.fullName;
    entity.username = request.username;
    if (request.password != null && !request.password.isEmpty()) {
      entity.password = PasswordHashingService.hash(request.password);
    }
    entity.role = request.role;
    entity.active = request.active == null || request.active;
    return CoffeePosMapper.toUserDto(userRepository.save(entity));
  }

  public String delete(Long id) {
    if (!userRepository.existsById(id)) {
      throw new ResourceNotFoundException("User not found");
    }

    long orderCount = orderRepository.countByCashierId(id);
    if (orderCount > 0) {
      throw new ConflictException("This user is referenced by " + orderCount + " order(s). Remove those orders first.");
    }

    userRepository.deleteById(id);
    return "User deleted successfully";
  }
}
