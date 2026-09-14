import * as SecureStore from 'expo-secure-store';

/**
 * M-03 — Secure Token Storage
 * توکن‌ها با Keychain (iOS) و KeyStore (Android) رمزنگاری و ذخیره می‌شوند
 * تا حتی بعد از بسته شدن کامل اپ از بین نروند و توسط اپ‌های دیگر خوانده نشوند.
 */

const KEYS = {
  ACCESS_TOKEN: 'athlete_access_token',
  REFRESH_TOKEN: 'athlete_refresh_token',
  USER: 'athlete_user_info',
};

export interface StoredUser {
  id: number | string;
  username: string;
  role: string;
  fullName?: string;
}

export const secureStorage = {
  async setTokens(accessToken: string, refreshToken: string) {
    await SecureStore.setItemAsync(KEYS.ACCESS_TOKEN, accessToken);
    await SecureStore.setItemAsync(KEYS.REFRESH_TOKEN, refreshToken);
  },

  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.ACCESS_TOKEN);
  },

  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(KEYS.REFRESH_TOKEN);
  },

  async setAccessToken(accessToken: string) {
    await SecureStore.setItemAsync(KEYS.ACCESS_TOKEN, accessToken);
  },

  async setUser(user: StoredUser) {
    await SecureStore.setItemAsync(KEYS.USER, JSON.stringify(user));
  },

  async getUser(): Promise<StoredUser | null> {
    const raw = await SecureStore.getItemAsync(KEYS.USER);
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  },

  async clearAll() {
    await SecureStore.deleteItemAsync(KEYS.ACCESS_TOKEN);
    await SecureStore.deleteItemAsync(KEYS.REFRESH_TOKEN);
    await SecureStore.deleteItemAsync(KEYS.USER);
  },
};
