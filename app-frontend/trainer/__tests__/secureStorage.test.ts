import * as SecureStore from 'expo-secure-store';
import { secureStorage } from '../src/storage/secureStorage';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

describe('secureStorage (M-03)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves access and refresh tokens under their own keys', async () => {
    await secureStorage.setTokens('access-123', 'refresh-456');

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('athlete_access_token', 'access-123');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('athlete_refresh_token', 'refresh-456');
  });

  it('reads back the access token', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce('stored-access-token');
    const token = await secureStorage.getAccessToken();
    expect(token).toBe('stored-access-token');
  });

  it('stores and parses the user object as JSON', async () => {
    const user = { id: 1, username: 'ali', role: 'athlete' };
    await secureStorage.setUser(user);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('athlete_user_info', JSON.stringify(user));

    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(JSON.stringify(user));
    const result = await secureStorage.getUser();
    expect(result).toEqual(user);
  });

  it('returns null when nothing is stored yet', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValueOnce(null);
    const result = await secureStorage.getUser();
    expect(result).toBeNull();
  });

  it('clearAll removes every stored key (used on Logout / expired session)', async () => {
    await secureStorage.clearAll();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('athlete_access_token');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('athlete_refresh_token');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('athlete_user_info');
  });
});
