import React from 'react';
import { Text, Pressable } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../src/context/AuthContext';

// همه‌ی وابستگی‌های خارجی AuthContext را Mock می‌کنیم تا فقط منطق خودش تست شود
jest.mock('../src/api/auth', () => ({
  loginRequest: jest.fn(),
  logoutRequest: jest.fn(),
}));
jest.mock('../src/api/client', () => ({
  performRefresh: jest.fn(),
  registerSessionExpiredHandler: jest.fn(),
}));
jest.mock('../src/storage/secureStorage', () => ({
  secureStorage: {
    getAccessToken: jest.fn(),
    getRefreshToken: jest.fn(),
    getUser: jest.fn(),
    setTokens: jest.fn(),
    setUser: jest.fn(),
    setAccessToken: jest.fn(),
    clearAll: jest.fn(),
  },
}));

import { loginRequest, logoutRequest } from '../src/api/auth';
import { performRefresh } from '../src/api/client';
import { secureStorage } from '../src/storage/secureStorage';

// یک کامپوننت کوچک که وضعیت AuthContext را روی صفحه نشان می‌دهد
// تا در تست‌ها بتوانیم با getByTestId مقدارش را بخوانیم.
function Probe() {
  const auth = useAuth();
  return (
    <>
      <Text testID="status">{auth.status}</Text>
      <Text testID="username">{auth.user?.username ?? ''}</Text>
      <Text testID="error">{auth.loginError ?? ''}</Text>
      <Pressable testID="loginBtn" onPress={() => auth.login('john', 'secret')} />
      <Pressable testID="logoutBtn" onPress={() => auth.logout()} />
    </>
  );
}

function renderAuth() {
  return render(
    <AuthProvider>
      <Probe />
    </AuthProvider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('AuthContext — M-05 Auto Login', () => {
  it('goes to "unauthenticated" when there is no stored token', async () => {
    (secureStorage.getAccessToken as jest.Mock).mockResolvedValue(null);
    (secureStorage.getRefreshToken as jest.Mock).mockResolvedValue(null);

    const { getByTestId } = renderAuth();

    await waitFor(() => expect(getByTestId('status').props.children).toBe('unauthenticated'));
  });

  it('goes to "authenticated" when tokens exist and refresh succeeds', async () => {
    (secureStorage.getAccessToken as jest.Mock).mockResolvedValue('old-access');
    (secureStorage.getRefreshToken as jest.Mock).mockResolvedValue('refresh-token');
    (secureStorage.getUser as jest.Mock).mockResolvedValue({ id: 1, username: 'ali', role: 'athlete' });
    (performRefresh as jest.Mock).mockResolvedValue('new-access-token');

    const { getByTestId } = renderAuth();

    await waitFor(() => expect(getByTestId('status').props.children).toBe('authenticated'));
    expect(getByTestId('username').props.children).toBe('ali');
  });

  it('goes to "unauthenticated" and clears storage when refresh fails (expired refresh token)', async () => {
    (secureStorage.getAccessToken as jest.Mock).mockResolvedValue('old-access');
    (secureStorage.getRefreshToken as jest.Mock).mockResolvedValue('refresh-token');
    (performRefresh as jest.Mock).mockResolvedValue(null);

    const { getByTestId } = renderAuth();

    await waitFor(() => expect(getByTestId('status').props.children).toBe('unauthenticated'));
    expect(secureStorage.clearAll).toHaveBeenCalled();
  });
});

describe('AuthContext — M-02 / M-07 Login + Role Validation', () => {
  beforeEach(() => {
    (secureStorage.getAccessToken as jest.Mock).mockResolvedValue(null);
    (secureStorage.getRefreshToken as jest.Mock).mockResolvedValue(null);
  });

  it('logs in and becomes "authenticated" for a valid athlete account', async () => {
    (loginRequest as jest.Mock).mockResolvedValue({
      access: 'access-1',
      refresh: 'refresh-1',
      user: { id: 1, username: 'john', role: 'athlete' },
    });

    const { getByTestId } = renderAuth();
    await waitFor(() => expect(getByTestId('status').props.children).toBe('unauthenticated'));

    fireEvent.press(getByTestId('loginBtn'));

    await waitFor(() => expect(getByTestId('status').props.children).toBe('authenticated'));
    expect(secureStorage.setTokens).toHaveBeenCalledWith('access-1', 'refresh-1');
  });

  it('rejects login and shows the exact error message for a Coach account (M-07)', async () => {
    (loginRequest as jest.Mock).mockResolvedValue({
      access: 'access-1',
      refresh: 'refresh-1',
      user: { id: 2, username: 'coach_amir', role: 'coach' },
    });

    const { getByTestId } = renderAuth();
    await waitFor(() => expect(getByTestId('status').props.children).toBe('unauthenticated'));

    fireEvent.press(getByTestId('loginBtn'));

    await waitFor(() =>
      expect(getByTestId('error').props.children).toBe('This account cannot access the athlete application.')
    );
    // نباید هیچ توکنی ذخیره شده باشد و کاربر همچنان لاگین‌نشده بماند
    expect(secureStorage.setTokens).not.toHaveBeenCalled();
    expect(getByTestId('status').props.children).toBe('unauthenticated');
  });

  it('shows a wrong-credentials error on 401 from the backend', async () => {
    (loginRequest as jest.Mock).mockRejectedValue({ response: { status: 401 } });

    const { getByTestId } = renderAuth();
    await waitFor(() => expect(getByTestId('status').props.children).toBe('unauthenticated'));

    fireEvent.press(getByTestId('loginBtn'));

    await waitFor(() => expect(getByTestId('error').props.children).not.toBe(''));
    expect(getByTestId('status').props.children).toBe('unauthenticated');
  });
});

describe('AuthContext — M-09 Logout', () => {
  it('calls the logout API, clears storage, and returns to "unauthenticated"', async () => {
    (secureStorage.getAccessToken as jest.Mock).mockResolvedValue('access');
    (secureStorage.getRefreshToken as jest.Mock).mockResolvedValue('refresh-token');
    (secureStorage.getUser as jest.Mock).mockResolvedValue({ id: 1, username: 'ali', role: 'athlete' });
    (performRefresh as jest.Mock).mockResolvedValue('new-access');

    const { getByTestId } = renderAuth();
    await waitFor(() => expect(getByTestId('status').props.children).toBe('authenticated'));

    fireEvent.press(getByTestId('logoutBtn'));

    await waitFor(() => expect(getByTestId('status').props.children).toBe('unauthenticated'));
    expect(logoutRequest).toHaveBeenCalledWith('refresh-token');
    expect(secureStorage.clearAll).toHaveBeenCalled();
    expect(getByTestId('username').props.children).toBe('');
  });

  it('still clears local session even if the logout API call fails', async () => {
    (secureStorage.getAccessToken as jest.Mock).mockResolvedValue('access');
    (secureStorage.getRefreshToken as jest.Mock).mockResolvedValue('refresh-token');
    (secureStorage.getUser as jest.Mock).mockResolvedValue({ id: 1, username: 'ali', role: 'athlete' });
    (performRefresh as jest.Mock).mockResolvedValue('new-access');
    (logoutRequest as jest.Mock).mockRejectedValue(new Error('network down'));

    const { getByTestId } = renderAuth();
    await waitFor(() => expect(getByTestId('status').props.children).toBe('authenticated'));

    fireEvent.press(getByTestId('logoutBtn'));

    await waitFor(() => expect(getByTestId('status').props.children).toBe('unauthenticated'));
    expect(secureStorage.clearAll).toHaveBeenCalled();
  });
});
