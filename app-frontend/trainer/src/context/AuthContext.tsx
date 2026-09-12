import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { performRefresh, registerSessionExpiredHandler } from '../api/client';
import { loginRequest, logoutRequest } from '../api/auth';
import { secureStorage, StoredUser } from '../storage/secureStorage';
import { ALLOWED_ROLE } from '../config/api';

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  status: AuthStatus; // M-04: آیا در حال بررسی اولیه هستیم؟ لاگین شده؟ نشده؟
  user: StoredUser | null; // M-04: کاربر کیست؟
  isLoggingIn: boolean;
  loginError: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearLoginError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const ROLE_ERROR_MESSAGE = 'This account cannot access the athlete application.';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<AuthStatus>('checking');
  const [user, setUser] = useState<StoredUser | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // M-09: وقتی Refresh Token هم نامعتبر شد (توسط interceptor خبر می‌رسد)
  const forceLogout = async () => {
    await secureStorage.clearAll();
    setUser(null);
    setStatus('unauthenticated');
  };

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      forceLogout();
    });
  }, []);

  // M-05 — Auto Login
  // Open App -> Token Exists? -> Yes -> Check/Refresh Token -> Open App
  //                            -> No / Invalid -> Go to Login
  useEffect(() => {
    (async () => {
      try {
        const accessToken = await secureStorage.getAccessToken();
        const refreshToken = await secureStorage.getRefreshToken();

        if (!accessToken || !refreshToken) {
          setStatus('unauthenticated');
          return;
        }

        // برای اطمینان از اعتبار Access Token فعلی، همیشه یک Refresh انجام می‌دهیم.
        // (ساده و مطمئن‌تر از یک Endpoint جدا برای verify)
        const newToken = await performRefresh();
        if (!newToken) {
          await secureStorage.clearAll();
          setStatus('unauthenticated');
          return;
        }

        const storedUser = await secureStorage.getUser();
        if (storedUser && storedUser.role !== ALLOWED_ROLE) {
          // اگر نقش کاربر عوض شده باشد و دیگر Athlete نباشد
          await secureStorage.clearAll();
          setStatus('unauthenticated');
          return;
        }

        setUser(storedUser);
        setStatus('authenticated');
      } catch (e) {
        await secureStorage.clearAll();
        setStatus('unauthenticated');
      }
    })();
  }, []);

  // M-02 + M-07 — Login و بررسی نقش Athlete
  const login = async (username: string, password: string) => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const result = await loginRequest({ username, password });

      const role = result.user.role;
      if (role !== ALLOWED_ROLE) {
        // M-07: کاربر Coach یا هر نقش دیگری اجازه ورود به این اپ را ندارد
        setLoginError(ROLE_ERROR_MESSAGE);
        return;
      }

      await secureStorage.setTokens(result.access, result.refresh);
      const normalizedUser: StoredUser = {
        id: result.user.id,
        username: result.user.username,
        role: result.user.role,
        fullName: result.user.full_name ?? result.user.fullName,
      };
      await secureStorage.setUser(normalizedUser);

      setUser(normalizedUser);
      setStatus('authenticated');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 400 || status === 401) {
        setLoginError('نام کاربری یا رمز عبور اشتباه است.');
      } else {
        setLoginError('خطا در ارتباط با سرور. دوباره تلاش کنید.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  // M-09 — Logout
  const logout = async () => {
    try {
      const refreshToken = await secureStorage.getRefreshToken();
      await logoutRequest(refreshToken);
    } catch (e) {
      // حتی اگر Logout API شکست بخورد، Local session باید پاک شود
    } finally {
      await secureStorage.clearAll();
      setUser(null);
      setStatus('unauthenticated');
    }
  };

  const clearLoginError = () => setLoginError(null);

  const value = useMemo(
    () => ({ status, user, isLoggingIn, loginError, login, logout, clearLoginError }),
    [status, user, isLoggingIn, loginError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
