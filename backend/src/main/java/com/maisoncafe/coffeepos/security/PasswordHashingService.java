package com.maisoncafe.coffeepos.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public final class PasswordHashingService {
  private static final String PREFIX = "pbkdf2";
  private static final int ITERATIONS = 65536;
  private static final int KEY_LENGTH = 256;
  private static final int SALT_LENGTH = 16;
  private static final SecureRandom SECURE_RANDOM = new SecureRandom();

  private PasswordHashingService() {
  }

  public static String hash(String rawPassword) {
    try {
      byte[] salt = new byte[SALT_LENGTH];
      SECURE_RANDOM.nextBytes(salt);
      byte[] derived = derive(rawPassword, salt, ITERATIONS, KEY_LENGTH);
      return PREFIX + "$" + ITERATIONS + "$" + encode(salt) + "$" + encode(derived);
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to hash password", exception);
    }
  }

  public static boolean matches(String rawPassword, String storedPassword) {
    if (rawPassword == null || storedPassword == null) {
      return false;
    }
    if (!storedPassword.startsWith(PREFIX + "$")) {
      return MessageDigest.isEqual(rawPassword.getBytes(StandardCharsets.UTF_8), storedPassword.getBytes(StandardCharsets.UTF_8));
    }

    try {
      String[] parts = storedPassword.split("\\$");
      if (parts.length != 4) {
        return false;
      }
      int iterations = Integer.parseInt(parts[1]);
      byte[] salt = decode(parts[2]);
      byte[] expected = decode(parts[3]);
      byte[] actual = derive(rawPassword, salt, iterations, expected.length * 8);
      return MessageDigest.isEqual(expected, actual);
    } catch (Exception exception) {
      return false;
    }
  }

  public static boolean isHashed(String storedPassword) {
    return storedPassword != null && storedPassword.startsWith(PREFIX + "$");
  }

  private static byte[] derive(String rawPassword, byte[] salt, int iterations, int keyLength) throws Exception {
    PBEKeySpec spec = new PBEKeySpec(rawPassword.toCharArray(), salt, iterations, keyLength);
    try {
      SecretKeyFactory factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
      return factory.generateSecret(spec).getEncoded();
    } finally {
      spec.clearPassword();
    }
  }

  private static String encode(byte[] bytes) {
    return Base64.getEncoder().encodeToString(bytes);
  }

  private static byte[] decode(String value) {
    return Base64.getDecoder().decode(value);
  }
}
