import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { BASE_URL, ENDPOINTS } from '../config/api';
import { secureStorage } from '../storage/secureStorage';

/**
 * M-08 — Token Refresh
 * Request -> 401 -> Refresh Token -> New Access Token -> Retry Request
 *
 * اگر چند Request به‌طور همزمان با 401 مواجه شوند، فقط یک بار Refresh
 * فراخوانی می‌شود و بقیه Requestها منتظر نتیجه آن می‌مانند (queue).
 */

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

// وقتی Refresh Token هم نامعتبر بود، اپ باید کاربر را Logout کند.
// AuthContext این تابع را ست می‌کند تا client بتواند بدون import چرخه‌ای به آن خبر بدهد.
let onSessionExpired: (() => void) | null = null;
export const registerSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// یک نمونه‌ی جدا و بدون Interceptor برای خود Refresh (تا وارد حلقه‌ی بی‌پایان نشویم)
const rawClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await secureStorage.getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// از AuthContext هم برای Auto Login (M-05) استفاده می‌شود
export async function performRefresh(): Promise<string | null> {
  const refreshToken = await secureStorage.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await rawClient.post(ENDPOINTS.REFRESH, { refresh: refreshToken });
    // فرمت پاسخ رایج SimpleJWT: { access: string }. اگر بک‌اند فرمت دیگری دارد این خط را اصلاح کنید.
    const newAccessToken: string = response.data.access ?? response.data.accessToken;
    if (!newAccessToken) return null;

    await secureStorage.setAccessToken(newAccessToken);
    return newAccessToken;
  } catch (err) {
    return null;
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    const isUnauthorized = error.response?.status === 401;
    const alreadyRetried = originalRequest?._retry;

    if (!isUnauthorized || !originalRequest || alreadyRetried) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Request های دیگر منتظر نتیجه‌ی Refresh در حال اجرا می‌مانند
      return new Promise((resolve, reject) => {
        refreshQueue.push((token) => {
          if (!token) {
            reject(error);
            return;
          }
          originalRequest._retry = true;
          originalRequest.headers = originalRequest.headers ?? {};
          originalRequest.headers.Authorization = `Bearer ${token}`;
          resolve(apiClient(originalRequest));
        });
      });
    }

    isRefreshing = true;
    originalRequest._retry = true;

    const newToken = await performRefresh();
    isRefreshing = false;

    // به همه‌ی Requestهای منتظر خبر بده
    refreshQueue.forEach((cb) => cb(newToken));
    refreshQueue = [];

    if (!newToken) {
      // Refresh Token هم نامعتبر است -> کاربر باید دوباره Login کند
      onSessionExpired?.();
      return Promise.reject(error);
    }

    originalRequest.headers = originalRequest.headers ?? {};
    originalRequest.headers.Authorization = `Bearer ${newToken}`;
    return apiClient(originalRequest);
  }
);
