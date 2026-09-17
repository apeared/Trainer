/**
 * تمام مقادیر این فایل باید با API واقعی بک‌اند شما هماهنگ شود.
 * فقط BASE_URL و نام فیلدهای پاسخ لاگین (در src/api/auth.ts) را چک کنید.
 */

// آدرس پایه سرور - این مقدار را با آدرس واقعی جایگزین کنید
export const BASE_URL = 'https://YOUR_BACKEND_DOMAIN';

export const ENDPOINTS = {
  LOGIN: '/api/auth/login/',
  REFRESH: '/api/auth/token/refresh/', // اگر بک‌اند مسیر دیگری دارد اصلاح کنید
  LOGOUT: '/api/auth/logout/',
  CHANGE_PASSWORD: '/api/auth/change-password/',
  FORGOT_PASSWORD: '/api/auth/password-reset/', // اگر بک‌اند مسیر دیگری دارد اصلاح کنید
  REGISTER: '/api/athletes/', // مطابق مدل Athlete - مسیر واقعی را با بک‌اند خودتان هماهنگ کنید
};

// نقشی که این اپ برای آن ساخته شده است. اگر role دیگری برگردد، ورود رد می‌شود.
export const ALLOWED_ROLE = 'athlete';
