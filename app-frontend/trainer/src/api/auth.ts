import { ENDPOINTS } from '../config/api';
import { apiClient } from './client';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface BackendUser {
  id: number | string;
  username: string;
  role: string;
  full_name?: string;
  fullName?: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: BackendUser;
}

/**
 * M-02 — اتصال Login به Backend
 * POST /api/auth/login/
 *
 * توجه: نام فیلدهای پاسخ (access/refresh/user) را با پاسخ واقعی بک‌اند
 * خودتان هماهنگ کنید. اگر فرمت فرق دارد فقط همین تابع را اصلاح کنید.
 */
export async function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await apiClient.post(ENDPOINTS.LOGIN, payload);
  return {
    access: data.access ?? data.accessToken ?? data.tokens?.access,
    refresh: data.refresh ?? data.refreshToken ?? data.tokens?.refresh,
    user: data.user ?? data,
  };
}

/**
 * M-09 — Logout
 * سرور را هم مطلع می‌کنیم تا در صورت نیاز Refresh Token را Blacklist کند.
 * اگر این Request به هر دلیلی (قطعی شبکه و ...) شکست بخورد، باز هم باید
 * Local State و Storage پاک شود؛ بنابراین خطا را در AuthContext می‌بلعیم.
 */
export async function logoutRequest(refreshToken: string | null) {
  if (!refreshToken) return;
  await apiClient.post(ENDPOINTS.LOGOUT, { refresh: refreshToken });
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

/**
 * M-10 — Change Password Screen (Backend call)
 */
export async function changePasswordRequest(payload: ChangePasswordPayload) {
  const { data } = await apiClient.post(ENDPOINTS.CHANGE_PASSWORD, {
    old_password: payload.oldPassword,
    new_password: payload.newPassword,
  });
  return data;
}

/**
 * Forgot Password — چون کاربر هنوز Login نکرده، از apiClient معمولی استفاده می‌کنیم
 * (این Request نیازی به Access Token ندارد؛ نبودِ توکن مشکلی ایجاد نمی‌کند).
 */
export interface ForgotPasswordPayload {
  username?: string;
  email?: string;
}

/**
 * کاربر فقط یکی از این دو را وارد می‌کند (Username یا Email)، نه هر دو با هم.
 */
export async function requestPasswordReset(payload: ForgotPasswordPayload) {
  const { data } = await apiClient.post(ENDPOINTS.FORGOT_PASSWORD, payload);
  return data;
}

export interface RegisterPayload {
  username: string;
  password: string;
  email: string;
  phoneNumber: string;
}

/**
 * ثبت‌نام Athlete — دقیقاً مطابق مدل Django:
 * username (CharField), password (CharField), email (EmailField), phone_number (CharField)
 */
export async function registerRequest(payload: RegisterPayload) {
  const { data } = await apiClient.post(ENDPOINTS.REGISTER, {
    username: payload.username,
    password: payload.password,
    email: payload.email,
    phone_number: payload.phoneNumber,
  });
  return data;
}
