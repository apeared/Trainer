/**
 * M-08 — Token Refresh
 * این تست، خودِ axios واقعی را با یک نسخه‌ی ساده‌شده Mock می‌کند تا بتوانیم
 * Interceptor های ثبت‌شده در src/api/client.ts را مستقیم فراخوانی کنیم و
 * جریان Request -> 401 -> Refresh -> Retry را بدون تماس شبکه‌ی واقعی بسنجیم.
 */

jest.mock('../src/storage/secureStorage', () => ({
  secureStorage: {
    getAccessToken: jest.fn().mockResolvedValue('expired-access-token'),
    getRefreshToken: jest.fn().mockResolvedValue('valid-refresh-token'),
    setAccessToken: jest.fn(),
  },
}));

jest.mock('axios', () => {
  const instance: any = jest.fn((config: any) => Promise.resolve({ data: { retried: true }, config }));
  instance.create = jest.fn(() => instance);
  instance.post = jest.fn();
  instance.interceptors = {
    request: { use: jest.fn((fn: any) => (instance._requestInterceptor = fn)) },
    response: {
      use: jest.fn((success: any, error: any) => {
        instance._responseSuccess = success;
        instance._responseError = error;
      }),
    },
  };
  return instance;
});

import axios from 'axios';
import { secureStorage } from '../src/storage/secureStorage';
// Import کردن این ماژول باعث اجرا شدن axios.create(...) و ثبت Interceptorها می‌شود
import '../src/api/client';

const mockAxios = axios as any;

describe('apiClient response interceptor (M-08)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (secureStorage.getRefreshToken as jest.Mock).mockResolvedValue('valid-refresh-token');
  });

  it('on a 401, requests a new access token then retries the original request', async () => {
    // بار اول که Refresh فراخوانی می‌شود (توسط rawClient.post که همان mock instance است)
    mockAxios.post.mockResolvedValueOnce({ data: { access: 'brand-new-access-token' } });

    const originalRequest: any = { url: '/api/athlete/profile/', headers: {} };
    const error: any = {
      response: { status: 401 },
      config: originalRequest,
    };

    await mockAxios._responseError(error);

    // باید درخواست Refresh با Refresh Token ذخیره‌شده ارسال شده باشد
    expect(mockAxios.post).toHaveBeenCalledWith(
      expect.stringContaining('refresh'),
      { refresh: 'valid-refresh-token' }
    );

    // توکن جدید باید ذخیره شده باشد
    expect(secureStorage.setAccessToken).toHaveBeenCalledWith('brand-new-access-token');

    // درخواست اصلی باید با هدر Authorization جدید و _retry=true دوباره اجرا شده باشد
    expect(originalRequest._retry).toBe(true);
    expect(originalRequest.headers.Authorization).toBe('Bearer brand-new-access-token');
  });

  it('when the refresh token is also invalid, rejects and does not retry forever', async () => {
    mockAxios.post.mockRejectedValueOnce(new Error('refresh token expired'));

    const originalRequest: any = { url: '/api/athlete/profile/', headers: {} };
    const error: any = {
      response: { status: 401 },
      config: originalRequest,
    };

    await expect(mockAxios._responseError(error)).rejects.toBe(error);
  });

  it('does not attempt a refresh twice for the same request (_retry guard)', async () => {
    const originalRequest: any = { url: '/api/athlete/profile/', headers: {}, _retry: true };
    const error: any = {
      response: { status: 401 },
      config: originalRequest,
    };

    await expect(mockAxios._responseError(error)).rejects.toBe(error);
    expect(mockAxios.post).not.toHaveBeenCalled();
  });

  it('passes through non-401 errors untouched', async () => {
    const originalRequest: any = { url: '/api/athlete/profile/', headers: {} };
    const error: any = {
      response: { status: 500 },
      config: originalRequest,
    };

    await expect(mockAxios._responseError(error)).rejects.toBe(error);
    expect(mockAxios.post).not.toHaveBeenCalled();
  });
});
